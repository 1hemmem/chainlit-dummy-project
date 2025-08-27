import numpy as np
import wave
import os
from datetime import datetime
import chainlit as cl
import io

# Global variables to store audio data
audio_chunks = []


@cl.on_chat_start
async def on_chat_start_():
    await cl.Message(content="🎙️ Audio recorder ready! Use the Start Recording button to begin.").send()

@cl.on_message
async def on_message(message):
    print(f"🔄 Received message: {message.content}")
    await cl.Message(content=f"🔄 Received message: {message.content}").send()

@cl.on_audio_start
async def on_audio_start_():
    # print("🎙️ Audio recording started")
    global audio_chunks
    # audio_chunks.clear()  # Clear any previous chunks


@cl.on_audio_chunk
async def on_audio_chunk_(chunk : cl.InputAudioChunk):
    print(f"📡 Received chunk: {len(chunk.data)} bytes, type: {type(chunk.data)}")
    # Convert bytes to numpy array if needed
    try:
        if isinstance(chunk.data, bytes):
            # Convert bytes to Int16Array
            audio_data = np.frombuffer(chunk.data, dtype=np.int16)
        elif hasattr(chunk.data, '__iter__'):
            # Convert array-like to numpy array
            audio_data = np.array(chunk.data, dtype=np.int16)
        else:
            audio_data = chunk.data
            
        audio_chunks.append(audio_data)
        print(f"📊 Processed chunk: {len(audio_data)} samples")
        
    except Exception as e:
        print(f"❌ Error processing chunk: {e}")
        print(f"   Chunk data type: {type(chunk.data)}")
        if hasattr(chunk.data, '__len__'):
            print(f"   Chunk data length: {len(chunk.data)}")


@cl.on_audio_end
async def on_audio_end_():
    global audio_chunks
    
    print(f"🔄 Audio ended, processing {len(audio_chunks)} chunks...")

    if not audio_chunks:
        print("❌ No audio data received!")
        await cl.Message(content="No audio data received!").send()
        return

    try:
        # Combine all audio chunks
        print("🔄 Combining audio chunks...")
        combined_audio = np.concatenate(audio_chunks)
        
        # Audio parameters - try different sample rates
        sample_rate = 24000  # WavRecorder default is 24kHz, not 16kHz
        channels = 1
        sample_width = 2  # 16-bit = 2 bytes per sample
        
        # Create a unique filename with timestamp
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"recorded_audio_{timestamp}.wav"
        
        print(f"🔄 Saving {len(combined_audio)} samples to {filename}...")
        
        # Save as proper WAV file
        with wave.open(filename, 'wb') as wav_file:
            wav_file.setnchannels(channels)
            wav_file.setsampwidth(sample_width)
            wav_file.setframerate(sample_rate)
            
            # Convert numpy array to bytes
            audio_bytes = combined_audio.astype(np.int16).tobytes()
            wav_file.writeframes(audio_bytes)
        
        duration = len(combined_audio) / sample_rate
        file_size = os.path.getsize(filename)
        
        print(f"✅ Audio saved to {filename}")
        print(f"📊 Duration: {duration:.2f}s, Size: {file_size} bytes, Samples: {len(combined_audio)}")
        
        await cl.Message(content=f"🎵 Audio saved as **{filename}**\n\n📊 **Stats:**\n- Duration: {duration:.2f} seconds\n- File size: {file_size:,} bytes\n- Sample rate: {sample_rate:,} Hz\n- Samples: {len(combined_audio):,}").send()
        
    except Exception as e:
        print(f"❌ Error saving audio: {e}")
        print(f"   Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        await cl.Message(content=f"Error saving audio: {str(e)}").send()
    
    finally:
        # Clear chunks for next recording
        audio_chunks.clear()
        print("🧹 Cleared audio chunks for next recording")
