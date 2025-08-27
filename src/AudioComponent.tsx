import React, { useState } from 'react';
import { useAudio, useChatInteract } from '@chainlit/react-client';

const AudioComponent = () => {
  const { startConversation, endConversation, audioConnection, wavRecorder, wavStreamPlayer } = useAudio();
  const { startAudioStream, endAudioStream, sendAudioChunk } = useChatInteract();
  const [isRecording, setIsRecording] = useState(false);

  const startRecording = async () => {
    if (isRecording) return;
    
    try {
      console.log('Starting audio recording...');
      
      // Start audio stream (triggers on_audio_start)
      await startAudioStream();

      await wavRecorder.begin();
      // Begin recording with wavRecorder
      
      // *** Set isRecording to true only after the 'begin' call is complete. ***
      setIsRecording(true);

      // Start recording with chunk processor
      await wavRecorder.record(async (data: {mono: Int16Array, raw: Int16Array}) => {
        // Send audio chunks to backend
        console.log('Sending audio chunk...');
        console.log(data.mono);
        sendAudioChunk(false, 'pcm16', Date.now(), data.mono);
      });
      
      console.log('Recording started successfully');
      
    } catch (error) {
      console.error('Error starting recording:', error);
      // If there's an error, ensure isRecording is false
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    if (!isRecording) return;
    
    try {
      console.log('Stopping recording...');

      // End recording first
      console.log('Ending recording...');
      await wavRecorder.end();

      // End audio stream (triggers on_audio_end)
      console.log('Ending audio stream...');
      endAudioStream();

      // Set state to false after everything has completed
      setIsRecording(false);
      
      console.log('Recording stopped successfully');
      
    } catch (error) {
      console.error('Error stopping recording:', error);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <button
        onClick={startRecording}
        disabled={isRecording}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          backgroundColor: isRecording ? '#ccc' : '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          marginRight: '10px',
          cursor: isRecording ? 'not-allowed' : 'pointer'
        }}
      >
        🎙️ Start Recording
      </button>
      
      <button
        onClick={stopRecording}
        disabled={!isRecording}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          backgroundColor: !isRecording ? '#ccc' : '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: !isRecording ? 'not-allowed' : 'pointer'
        }}
      >
        ⏹️ Stop Recording
      </button>
      
      <div style={{ marginTop: '10px', fontSize: '14px' }}>
        Status: {isRecording ? '🔴 Recording...' : '⚪ Ready'}
      </div>
    </div>
  );
};

export default AudioComponent;