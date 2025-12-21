import { useState, useRef, useEffect } from 'react';
import { TranscriptionManager, TranscriptionState } from '../transcription/TranscriptionManager';

export default function TranscriptionDemo() {
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [state, setState] = useState(TranscriptionState.IDLE);
  const [error, setError] = useState<string | null>(null);
  const managerRef = useRef<TranscriptionManager>();

  useEffect(() => {
    managerRef.current = new TranscriptionManager();
    
    return () => {
      managerRef.current?.stop();
    };
  }, []);

  const startTranscription = async () => {
    setError(null);
    setTranscript('');
    setInterim('');
    
    try {
      await managerRef.current?.start({
        onTranscript: (text, isFinal) => {
          if (isFinal) {
            setTranscript(prev => prev + (prev ? ' ' : '') + text);
            setInterim('');
          } else {
            setInterim(text);
          }
        },
        onError: (err) => {
          setError(err.message);
        },
        onStateChange: setState
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const stopTranscription = async () => {
    await managerRef.current?.stop();
  };

  const clearTranscript = () => {
    setTranscript('');
    setInterim('');
    setError(null);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Real-time Speech Transcription</h1>
      <p style={{ color: '#666' }}>Powered by Deepgram Nova-3</p>
      
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <button 
          onClick={startTranscription}
          disabled={state !== TranscriptionState.IDLE}
          style={{ 
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: state === TranscriptionState.IDLE ? '#10a37f' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: state === TranscriptionState.IDLE ? 'pointer' : 'not-allowed',
            fontWeight: '600'
          }}
        >
          🎤 Start Recording
        </button>
        
        <button 
          onClick={stopTranscription}
          disabled={state === TranscriptionState.IDLE}
          style={{ 
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: state !== TranscriptionState.IDLE ? '#ef4444' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: state !== TranscriptionState.IDLE ? 'pointer' : 'not-allowed',
            fontWeight: '600'
          }}
        >
          ⏹ Stop Recording
        </button>

        <button 
          onClick={clearTranscript}
          disabled={state !== TranscriptionState.IDLE}
          style={{ 
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: state === TranscriptionState.IDLE ? '#6b7280' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: state === TranscriptionState.IDLE ? 'pointer' : 'not-allowed',
            fontWeight: '600'
          }}
        >
          🗑 Clear
        </button>
      </div>
      
      <div style={{ 
        marginBottom: '20px',
        padding: '12px',
        backgroundColor: state === TranscriptionState.ACTIVE ? '#d1fae5' : '#f3f4f6',
        border: `2px solid ${state === TranscriptionState.ACTIVE ? '#10b981' : '#e5e7eb'}`,
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px'
      }}>
        <div style={{
          width: '12px',
          height: '12px',
          borderRadius: '50%',
          backgroundColor: state === TranscriptionState.ACTIVE ? '#10b981' : '#9ca3af',
          animation: state === TranscriptionState.ACTIVE ? 'pulse 1.5s infinite' : 'none'
        }}></div>
        <strong>Status:</strong> 
        <span style={{ textTransform: 'capitalize' }}>{state}</span>
      </div>
      
      {error && (
        <div style={{ 
          padding: '12px', 
          backgroundColor: '#fee2e2', 
          border: '2px solid #fecaca',
          borderRadius: '6px',
          marginBottom: '20px',
          color: '#991b1b'
        }}>
          <strong>⚠️ Error:</strong> {error}
        </div>
      )}
      
      <div style={{ 
        padding: '20px', 
        backgroundColor: '#ffffff', 
        border: '2px solid #e5e7eb',
        borderRadius: '8px',
        minHeight: '300px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={{ 
          marginBottom: '15px',
          paddingBottom: '10px',
          borderBottom: '2px solid #e5e7eb'
        }}>
          <strong style={{ fontSize: '18px' }}>Transcript</strong>
        </div>
        
        <div style={{ 
          fontSize: '16px',
          lineHeight: '1.6',
          color: '#1f2937',
          minHeight: '200px'
        }}>
          {transcript || (
            <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>
              Your transcription will appear here...
            </span>
          )}
        </div>
        
        {interim && (
          <div style={{ 
            marginTop: '15px',
            paddingTop: '15px',
            borderTop: '1px dashed #d1d5db',
            color: '#6b7280', 
            fontStyle: 'italic',
            fontSize: '15px'
          }}>
            <strong>Listening:</strong> {interim}
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}