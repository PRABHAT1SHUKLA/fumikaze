// A self-contained Node.js script to fetch and display a YouTube video transcript.

// First, ensure you have the new, more reliable library installed:
// npm install @freetube/yt-caption-scraper

// Import the necessary module.
const { getCaptions } = require('@freetube/yt-caption-scraper');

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

    // Use the new library to get the transcript data.
    const captions = await getCaptions({ videoID: videoId });

    // If no captions are returned, it means no transcript was found.
    if (!captions || captions.length === 0) {
      console.log('⚠️ No transcripts were found for this video. It may not have subtitles.');
      return;
    }

    console.log(`✅ Successfully fetched ${captions.length} segments.`);
    console.log('\n📝 FULL TRANSCRIPT:');
    console.log('-'.repeat(60));
    
    // The new library provides the text directly. We'll format it with timestamps.
    captions.forEach((item, index) => {
      // The new library provides a timestamp in seconds.
      const timestamp = Math.floor(item.start);
      const minutes = Math.floor(timestamp / 60);
      const seconds = timestamp % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      
      console.log(`[${timeString}] ${item.text}`);
    });

  } catch (error) {
    // Catch any errors that occur during the fetch process and log them.
    console.error('❌ An error occurred:', error.message);
    if (error.message.includes('404')) {
      console.error('The video may not exist or the ID is incorrect.');
    }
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
