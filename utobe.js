// A self-contained Node.js script to fetch and display a YouTube video transcript.

// First, ensure you have the 'youtube-transcript' library installed:
// npm install youtube-transcript

// Import the necessary module.
const { YoutubeTranscript } = require('youtube-transcript');

// A simple utility function to extract the video ID from a YouTube URL.
const getYouTubeId = (url) => {
  // Regular expression to match common YouTube URL formats.
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
  return match && match[1] ? match[1] : null;
};

// Main asynchronous function to fetch and process the transcript.
async function fetchAndDisplayTranscript(videoUrl) {
  try {
    const videoId = getYouTubeId(videoUrl);

    // Validate that a valid video ID was found.
    if (!videoId) {
      console.log('❌ Invalid YouTube URL. Please provide a valid link.');
      return;
    }

    console.log(`🎬 Attempting to fetch transcript for video ID: ${videoId}`);

    // Use the 'youtube-transcript' library to get the transcript data.
    const transcriptData = await YoutubeTranscript.fetchTranscript(videoId);

    // If no data is returned, it means no transcript was found.
    if (!transcriptData || transcriptData.length === 0) {
      console.log('⚠️ No transcripts were found for this video. It may not have subtitles.');
      return;
    }

    console.log(`✅ Successfully fetched ${transcriptData.length} segments.`);
    console.log('\n📝 FULL TRANSCRIPT:');
    console.log('-'.repeat(60));
    
    // Iterate through each segment of the transcript and format it for display.
    transcriptData.forEach((item, index) => {
      // Calculate minutes and seconds from the offset timestamp.
      const timestamp = Math.floor(item.offset / 1000);
      const minutes = Math.floor(timestamp / 60);
      const seconds = timestamp % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      
      console.log(`[${timeString}] ${item.text}`);
    });

  } catch (error) {
    // Catch any errors that occur during the fetch process and log them.
    console.error('❌ An error occurred:', error.message);
  }
}

// Get the video URL from the command line arguments.
// process.argv[0] is 'node', process.argv[1] is the script name.
// The first user argument is at index 2.
const videoUrl = process.argv[2];

// Check if a URL was provided. If not, print the usage instructions.
if (!videoUrl) {
  console.log('Usage: node your-script-name.js "YOUTUBE_URL"');
  // Exit the process with an error code.
  process.exit(1);
}

// Call the main function with the provided URL.
fetchAndDisplayTranscript(videoUrl);

