package com.internai.platform.exception;

public class AiEngineUnavailableException extends RuntimeException {
    public AiEngineUnavailableException(String message, Throwable cause) {
        super(message, cause);
    }
}
