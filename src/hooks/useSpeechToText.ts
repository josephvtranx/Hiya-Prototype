import { useCallback, useEffect, useMemo, useRef, useState } from "react";

// Minimal Web Speech API type definitions (for environments where DOM lib is missing these)
interface SpeechRecognitionAlternative { transcript: string; confidence: number; }
interface SpeechRecognitionResult { length: number; isFinal: boolean; [index: number]: SpeechRecognitionAlternative; }
interface SpeechRecognitionResultList { length: number; [index: number]: SpeechRecognitionResult; }
interface SpeechRecognitionEvent extends Event { resultIndex: number; results: SpeechRecognitionResultList; }
interface SpeechRecognitionErrorEvent extends Event { error: string; message?: string }
interface SpeechRecognition extends EventTarget {
	lang: string;
	continuous: boolean;
	interimResults: boolean;
	onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
	onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
	onend: ((this: SpeechRecognition, ev: Event) => any) | null;
	onstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onaudiostart?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onaudioend?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onsoundstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onsoundend?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onspeechstart?: ((this: SpeechRecognition, ev: Event) => any) | null;
	onspeechend?: ((this: SpeechRecognition, ev: Event) => any) | null;
	start(): void;
	stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognition;

declare global {
	// Support for prefixed Web Speech API on some browsers
	interface Window {
		webkitSpeechRecognition?: SpeechRecognitionConstructor;
	}
}

export interface UseSpeechToTextOptions {
	language?: string;
	continuous?: boolean;
	interimResults?: boolean;
	autoRestartOnNetworkError?: boolean;
	maxAutoRestarts?: number;
	restartDelayMs?: number;
	onFinalResult?: (text: string, meta: { startMs: number; endMs: number }) => void;
}

export interface UseSpeechToTextResult {
	isSupported: boolean;
	isRecording: boolean;
	transcript: string[];
	interimText: string;
	error?: string;
	start: () => void;
	stop: () => void;
}

export function useSpeechToText(options: UseSpeechToTextOptions = {}): UseSpeechToTextResult {
	const {
		language = "en-US",
		continuous = true,
		interimResults = true,
		autoRestartOnNetworkError = true,
		maxAutoRestarts = 2,
		restartDelayMs = 800,
		onFinalResult,
	} = options;

	const RecognitionCtor: SpeechRecognitionConstructor | undefined = useMemo(() => {
		return (
			(window as unknown as { SpeechRecognition?: SpeechRecognitionConstructor }).SpeechRecognition ||
			window.webkitSpeechRecognition
		);
	}, []);

	const isSupported = Boolean(RecognitionCtor);
	console.log("Speech recognition support:", { isSupported, RecognitionCtor: !!RecognitionCtor });
const recognitionRef = useRef<SpeechRecognition | null>(null);
const micStreamRef = useRef<MediaStream | null>(null);
	const shouldContinueRef = useRef<boolean>(false);
	const sessionStartEpochMsRef = useRef<number | null>(null);
	const currentSpeechStartEpochMsRef = useRef<number | null>(null);

	const [isRecording, setIsRecording] = useState(false);
	const [transcript, setTranscript] = useState<string[]>([]);
	const [interimText, setInterimText] = useState("");
	const [error, setError] = useState<string | undefined>(undefined);
	const restartAttemptsRef = useRef(0);

	useEffect(() => {
		if (!isSupported) return;

		const recognition = new RecognitionCtor!();
		recognition.lang = language;
		recognition.continuous = continuous;
		recognition.interimResults = interimResults;
		// Hint to return only the best hypothesis
		(RecognitionCtor as any) && ((recognition as any).maxAlternatives = 1);


		recognition.onresult = (event: SpeechRecognitionEvent) => {
			let finalTexts: string[] = [];
			let interim = "";
			for (let i = event.resultIndex; i < event.results.length; i++) {
				const result = event.results[i];
				const text = result[0]?.transcript ?? "";
				if (result.isFinal) {
					finalTexts.push(text.trim());
					// Emit per-final segment with timestamps if possible
					if (onFinalResult) {
						const now = Date.now();
						const sessionStart = sessionStartEpochMsRef.current ?? now;
						const speechStart = currentSpeechStartEpochMsRef.current ?? now;
						const startMs = Math.max(0, speechStart - sessionStart);
						const endMs = Math.max(startMs, now - sessionStart);
						onFinalResult(text.trim(), { startMs, endMs });
					}
				} else {
					interim += text;
				}
			}
			if (finalTexts.length) {
				setTranscript((prev) => [...prev, ...finalTexts]);
			}
			setInterimText(interim);
		};


		recognition.onerror = (e: SpeechRecognitionErrorEvent) => {
			console.error("[STT] onerror", e);
			setError(e.error || "speech_recognition_error");
			setIsRecording(false);
			if (
				autoRestartOnNetworkError &&
				e.error === "network" &&
				restartAttemptsRef.current < maxAutoRestarts
			) {
				restartAttemptsRef.current += 1;
				const attempt = restartAttemptsRef.current;
				console.debug("[STT] scheduling auto-restart due to network error", { attempt });
				setTimeout(() => {
					try {
						recognition.stop();
					} catch {}
					try {
						recognition.start();
						console.debug("[STT] auto-restart start() called", { attempt });
					} catch (err) {
						console.warn("[STT] auto-restart failed", err);
					}
				}, restartDelayMs);
			}
		};

		recognition.onstart = () => {
			console.debug("[STT] onstart");
			setIsRecording(true);
		};

		recognition.onaudiostart = () => console.debug("[STT] onaudiostart");
		recognition.onaudioend = () => console.debug("[STT] onaudioend");
		recognition.onsoundstart = () => console.debug("[STT] onsoundstart");
		recognition.onsoundend = () => console.debug("[STT] onsoundend");
		recognition.onspeechstart = () => console.debug("[STT] onspeechstart");
		recognition.onspeechend = () => console.debug("[STT] onspeechend");

		// Track rough speech segment start
		recognition.onspeechstart = () => {
			console.debug("[STT] onspeechstart");
			currentSpeechStartEpochMsRef.current = Date.now();
		};
		recognition.onspeechend = () => {
			console.debug("[STT] onspeechend");
			currentSpeechStartEpochMsRef.current = null;
		};

		recognition.onend = () => {
			console.debug("[STT] onend");
			setIsRecording(false);
			// Keep-alive: if the user intends to keep recording, try to restart
			if (shouldContinueRef.current && recognitionRef.current) {
				setTimeout(() => {
					try {
						console.debug("[STT] keep-alive restart after onend");
						recognitionRef.current!.start();
					} catch (e) {
						console.warn("[STT] keep-alive restart failed", e);
					}
				}, 250);
			}
		};

		recognitionRef.current = recognition;

	return () => {
			console.debug("[STT] cleanup: stopping recognition");
			try {
				recognition.stop();
			} catch {
				/* no-op */
			}
			recognitionRef.current = null;
		try {
			micStreamRef.current?.getTracks()?.forEach((t) => t.stop());
			micStreamRef.current = null;
		} catch {}
			restartAttemptsRef.current = 0;
		};
	}, [RecognitionCtor, isSupported, language, continuous, interimResults]);

const start = useCallback(() => {
    console.log("Start button clicked", { isSupported, hasRecognition: !!recognitionRef.current });
    if (!isSupported || !recognitionRef.current) return;
    setError(undefined);
    setInterimText("");
    setIsRecording(true);
    restartAttemptsRef.current = 0;
		shouldContinueRef.current = true;
		sessionStartEpochMsRef.current = Date.now();
    // Preflight microphone access to avoid opaque network errors
    if (navigator?.mediaDevices?.getUserMedia) {
        console.log("Requesting microphone access...");
        navigator.mediaDevices
            .getUserMedia({ audio: true })
            .then((stream) => {
                console.log("Microphone access granted");
                micStreamRef.current = stream;
                // Give the device a brief moment to initialize
                setTimeout(() => {
                    try {
                        console.log("Starting speech recognition...");
                        recognitionRef.current!.start();
                    } catch (e) {
                        console.warn("[STT] start() error (often harmless if already started)", e);
                    }
                }, 150);
            })
            .catch((err) => {
                console.error("[STT] microphone getUserMedia error", err);
                setError("microphone_permission_denied");
                setIsRecording(false);
            });
    } else {
        try {
            console.debug("[STT] start() called (no mic preflight available)");
            recognitionRef.current.start();
        } catch (e) {
            console.warn("[STT] start() error (often harmless if already started)", e);
        }
    }
}, [isSupported]);

const stop = useCallback(() => {
    if (!isSupported || !recognitionRef.current) return;
    try {
        console.debug("[STT] stop() called");
        recognitionRef.current.stop();
    } finally {
        setIsRecording(false);
			shouldContinueRef.current = false;
        try {
            micStreamRef.current?.getTracks()?.forEach((t) => t.stop());
            micStreamRef.current = null;
        } catch {}
    }
}, [isSupported]);

	return { isSupported, isRecording, transcript, interimText, error, start, stop };
}


