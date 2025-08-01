// debug-fetcher.js
console.log('🚀 Script started');

// Check if youtube-transcript is available
try {
  const { YoutubeTranscript } = require('youtube-transcript');
  console.log('✅ youtube-transcript library loaded successfully');
} catch (error) {
  console.error('❌ Error loading youtube-transcript:', error.message);
  console.log('💡 Try running: npm install youtube-transcript');
  process.exit(1);
}

// Check command line arguments
console.log('📋 Command line arguments:', process.argv);

const videoUrl = process.argv[2];
console.log('🔗 Video URL:', videoUrl);

if (!videoUrl) {
  console.log('❌ No URL provided');
  console.log('Usage: node debug-fetcher.js "https://www.youtube.com/watch?v=VIDEO_ID"');
  process.exit(1);
}

// Function to extract video ID
function getYouTubeId(url) {
  console.log('🔍 Extracting video ID from:', url);
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
  const videoId = match && match[1] ? match[1] : null;
  console.log('📹 Extracted video ID:', videoId);
  return videoId;
}

// Main function
async function fetchTranscript(videoUrl) {
  const { YoutubeTranscript } = require('youtube-transcript');
  
  try {
    console.log('⏳ Starting transcript fetch process...');
    
    const videoId = getYouTubeId(videoUrl);
    
    if (!videoId) {
      console.error('❌ Invalid YouTube URL format');
      return;
    }
    
    console.log('📡 Calling YoutubeTranscript.fetchTranscript...');
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);

    console.log(transcript);
    
    console.log('✅ Transcript fetched successfully!');
    console.log(`📊 Number of segments: ${transcript.length}`);
    
    if (transcript.length > 0) {
      console.log('\n📝 First few segments:');
      console.log('=' .repeat(50));
      
      // Show first 5 segments
      transcript.slice(0, 5).forEach((item, index) => {
        const timestamp = Math.floor(item.offset);
        const minutes = Math.floor(timestamp / 60);
        const seconds = timestamp % 60;
        const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        console.log(`${index + 1}. [${timeString}] ${item.text}`);
      });
      
      if (transcript.length > 5) {
        console.log(`... and ${transcript.length - 5} more segments`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error details:');
    console.error('   Message:', error.message);
    console.error('   Stack:', error.stack);
    
    // Provide helpful suggestions
    if (error.message.includes('Could not retrieve a transcript')) {
      console.log('\n💡 Possible solutions:');
      console.log('   - Try a different video (this one might not have captions)');
      console.log('   - Check if the video is public and available');
      console.log('   - Some videos have captions disabled by the creator');
    } else if (error.message.includes('fetch')) {
      console.log('\n💡 This might be a network issue. Check your internet connection.');
    }
  }
}

// Run the script
console.log('🎬 YouTube Transcript Debug Fetcher');
fetchTranscript(videoUrl);