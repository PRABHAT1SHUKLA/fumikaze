// transcript-fetcher.js
const { YoutubeTranscript } = require('youtube-transcript');

// Function to extract video ID from YouTube URL
function getYouTubeId(url) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
  return match && match[1] ? match[1] : null;
}

// Function to fetch and display transcript
async function fetchTranscript(videoUrl) {
  try {
    console.log('🔍 Processing URL:', videoUrl);
    
    const videoId = getYouTubeId(videoUrl);
    
    if (!videoId) {
      console.error('❌ Invalid YouTube URL');
      return;
    }
    
    console.log('📹 Video ID:', videoId);
    console.log('⏳ Fetching transcript...\n');
    
    // Fetch the transcript
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    
    console.log('✅ Transcript fetched successfully!\n');
    console.log('📝 TRANSCRIPT:');
    console.log('=' .repeat(50));
    
    // Display transcript with timestamps
    transcript.forEach((item, index) => {
      const timestamp = Math.floor(item.offset);
      const minutes = Math.floor(timestamp / 60);
      const seconds = timestamp % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      
      console.log(`[${timeString}] ${item.text}`);
    });
    
    console.log('=' .repeat(50));
    console.log(`\n📊 Total segments: ${transcript.length}`);
    
    // Optionally save to file
    const fs = require('fs');
    const formattedTranscript = transcript.map(item => {
      const timestamp = Math.floor(item.offset);
      const minutes = Math.floor(timestamp / 60);
      const seconds = timestamp % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      return `[${timeString}] ${item.text}`;
    }).join('\n');
    
    fs.writeFileSync(`transcript_${videoId}.txt`, formattedTranscript);
    console.log(`💾 Transcript saved to: transcript_${videoId}.txt`);
    
  } catch (error) {
    console.error('❌ Error fetching transcript:', error.message);
    
    if (error.message.includes('Could not retrieve a transcript')) {
      console.log('💡 Possible reasons:');
      console.log('   - Video has no captions/subtitles');
      console.log('   - Captions are disabled by the creator');
      console.log('   - Video is private or restricted');
    }
  }
}

// Command line usage
if (require.main === module) {
  const videoUrl = process.argv[2];
  
  if (!videoUrl) {
    console.log('Usage: node transcript-fetcher.js <YouTube_URL>');
    console.log('Example: node transcript-fetcher.js "https://www.youtube.com/watch?v=dQw4w9WgXcQ"');
    process.exit(1);
  }
  
  fetchTranscript(videoUrl);
}

module.exports = { fetchTranscript, getYouTubeId };