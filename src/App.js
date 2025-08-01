import React, { useState } from 'react';

// The 'youtube-transcript-api' library is used to fetch the transcript directly in the browser.
// We'll load the library from a CDN in a separate script tag.

// This is the main component for our YouTube Transcript App.
export default function App() {
  // State to hold the URL entered by the user
  const [videoUrl, setVideoUrl] = useState('');
  // State to hold the fetched transcript
  const [transcript, setTranscript] = useState('');
  // State to manage the loading status
  const [isLoading, setIsLoading] = useState(false);
  // State to handle and display errors
  const [error, setError] = useState('');

  // Function to extract the video ID from a YouTube URL
  const getYouTubeId = (url) => {
    let id = '';
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
    if (match && match[1]) {
      id = match[1];
    }
    return id;
  };

  // Asynchronous function to fetch the transcript from the given URL
  const fetchTranscript = async () => {
    // Clear any previous error and transcript
    setError('');
    setTranscript('');
    setIsLoading(true);

    const videoId = getYouTubeId(videoUrl);

    // Check if a valid video ID was found
    if (!videoId) {
      setError('Please enter a valid YouTube URL.');
      setIsLoading(false);
      return;
    }

    try {
      // Use the YouTubeTranscriptApi to fetch the transcript
      // The library is available globally as 'YouTubeTranscriptApi'
      const transcriptData = await window.YouTubeTranscriptApi.getTranscript(videoId);

      // Join the transcript parts into a single string with timestamps
      const fullTranscript = transcriptData.map(line => `[${line.offset.toFixed(2)}s] ${line.text}`).join('\n');
      setTranscript(fullTranscript);

    } catch (err) {
      console.error(err);
      // Handle different types of errors
      if (err.message.includes('No transcripts were found')) {
        setError('No transcripts were found for this video. It might not have subtitles.');
      } else {
        setError('An error occurred while fetching the transcript. Please check the URL and try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Tailwind CSS classes are used for a clean and responsive design.
    // The main container is centered and uses a pleasant color scheme.
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-xl w-full">
        {/* Header section with a title and description */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-gray-800">YouTube Transcript Reader</h1>
          <p className="mt-2 text-gray-600">Enter a YouTube video URL to get its transcript.</p>
        </div>

        {/* Input and button section */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input
            type="text"
            className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            // Allows the user to press Enter to fetch the transcript
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                fetchTranscript();
              }
            }}
          />
          <button
            onClick={fetchTranscript}
            className="p-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
            disabled={isLoading}
          >
            {/* Button text changes based on the loading state */}
            {isLoading ? 'Fetching...' : 'Get Transcript'}
          </button>
        </div>

        {/* Display area for loading, errors, or the transcript */}
        <div className="bg-gray-50 p-4 rounded-lg shadow-inner">
          {isLoading ? (
            // Loading message
            <div className="text-center text-gray-500">
              Loading transcript...
            </div>
          ) : error ? (
            // Error message
            <div className="text-red-500 font-medium">
              Error: {error}
            </div>
          ) : transcript ? (
            // Transcript display area, with scrolling for long text
            <div className="overflow-y-auto max-h-96 text-gray-700 whitespace-pre-wrap">
              {transcript}
            </div>
          ) : (
            // Initial prompt message
            <div className="text-center text-gray-500">
              Paste a YouTube URL above and click "Get Transcript".
            </div>
          )}
        </div>
      </div>

      {/* This script loads the youtube-transcript-api library from a CDN */}
      <script src="https://cdn.jsdelivr.net/npm/youtube-transcript-api/dist/main.js"></script>
    </div>
  );
}
