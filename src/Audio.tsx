import React, { useState } from 'react';
import { useAudio } from '@chainlit/react-client';

const Audio = () => {
  const { startConversation, endConversation, audioConnection } = useAudio();
  const [isProcessing, setIsProcessing] = useState(false);

  const startRecording = async () => {
    if (audioConnection === 'on' || isProcessing) return;
    setIsProcessing(true);
    try {
      console.log('Starting conversation...');
      await startConversation();
    } catch (err) {
      console.error('Error starting conversation', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const stopRecording = async () => {
    if (audioConnection !== 'on' || isProcessing) return;
    setIsProcessing(true);
    try {
      console.log('Ending conversation...');
      await endConversation();
    } catch (err) {
      console.error('Error ending conversation', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <button
        onClick={startRecording}
        disabled={audioConnection === 'on' || isProcessing}
      >
        🎙️ Start Recording
      </button>
      <button
        onClick={stopRecording}
        disabled={audioConnection !== 'on' || isProcessing}
      >
        ⏹️ Stop Recording
      </button>
      <div>
        Status: {isProcessing
          ? '⏳ Processing...'
          : audioConnection === 'on'
          ? '🔴 Recording...'
          : '⚪ Ready'}
      </div>
    </div>
  );
};

export default Audio;
