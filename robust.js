// A self-contained Node.js script to fetch and display a YouTube video transcript.

// Before running this script, you must have the 'yt-dlp' command-line tool installed.
// Instructions for installation: https://github.com/yt-dlp/yt-dlp#installation
// This script does NOT require 'youtube-dl-exec' anymore.

// Import the necessary modules.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// A simple utility function to extract the video ID from a YouTube URL.
const getYouTubeId = (url) => {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
  return match && match[1] ? match[1] : null;
};

// Main asynchronous function to fetch and process the transcript.
async function fetchAndDisplayTranscript(videoUrl) {
  // First, check if yt-dlp is installed.
  try {
    execSync('yt-dlp --version', { stdio: 'ignore' });
    console.log('✅ yt-dlp is installed and ready.');
  } catch (error) {
    console.error('❌ Error: yt-dlp is not installed or not in your system\'s PATH.');
    console.error('Please install it first: https://github.com/yt-dlp/yt-dlp#installation');
    return;
  }
  
  let tempFilePath; // To store the path of the downloaded VTT file.
  
  try {
    const videoId = getYouTubeId(videoUrl);

    // Validate that a valid video ID was found.
    if (!videoId) {
      console.log('❌ Invalid YouTube URL. Please provide a valid link.');
      return;
    }

    console.log(`🎬 Attempting to fetch transcript for video ID: ${videoId}`);
    
    // Define the output file name template for yt-dlp.
    const outputTemplate = 'temp_transcript_%(id)s.%(ext)s';

    // Use child_process.execSync to run yt-dlp and download the VTT file.
    // The --write-auto-subs flag downloads the auto-generated captions.
    // The --skip-download flag prevents the video itself from being downloaded.
    // The --sub-lang en flag specifies to get English subtitles.
    execSync(`yt-dlp --write-auto-subs --skip-download --sub-lang en --output "${outputTemplate}" "${videoUrl}"`, {
      stdio: 'inherit',
    });
    
    // Construct the path to the downloaded VTT file.
    tempFilePath = path.join(process.cwd(), `temp_transcript_${videoId}.en.vtt`);

    // Check if the file was created successfully.
    if (!fs.existsSync(tempFilePath)) {
      console.log('⚠️ No automatic captions were found for this video. It may not have subtitles.');
      return;
    }

    console.log(`✅ Successfully downloaded transcript to: ${tempFilePath}`);

    // Read the content of the VTT file.
    const vttText = fs.readFileSync(tempFilePath, 'utf8');
    
    console.log('\n📝 FULL TRANSCRIPT:');
    console.log('-'.repeat(60));
    
    // Parse the VTT text and display it.
    const lines = vttText.split('\n');
    let currentTimestamp = '';
    lines.forEach(line => {
      // Look for the timestamp line (e.g., "00:00:02.133 --> 00:00:05.100")
      if (line.includes('-->')) {
        const timestamp = line.split(' ')[0];
        const [hours, minutes, seconds] = timestamp.split(':').map(val => Math.floor(parseFloat(val)));
        currentTimestamp = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      } else if (line.trim() !== '' && !line.startsWith('WEBVTT') && !line.startsWith('Kind:') && !/^\d+$/.test(line.trim())) {
        // Exclude blank lines, VTT headers, and cue numbers.
        console.log(`[${currentTimestamp}] ${line}`);
      }
    });

  } catch (error) {
    console.error('❌ An error occurred:', error.message);
  } finally {
    // This block ensures the temporary file is deleted even if an error occurs.
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
      console.log(`\n🗑️ Cleaned up temporary file: ${path.basename(tempFilePath)}`);
    }
  }
}

// Get the video URL from the command line arguments.
const videoUrl = process.argv[2];

// Check if a URL was provided. If not, print the usage instructions.
if (!videoUrl) {
  console.log('Usage: node your-script-name.js "YOUTUBE_URL"');
  process.exit(1);
}

// Call the main function with the provided URL.
fetchAndDisplayTranscript(videoUrl);
