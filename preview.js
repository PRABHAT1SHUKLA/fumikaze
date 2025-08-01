// preview-fetcher.js - Shows just first 10 segments
const { YoutubeTranscript } = require('youtube-transcript');

function getYouTubeId(url) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?]{11})/);
  return match && match[1] ? match[1] : null;
}

async function previewTranscript(videoUrl) {
  try {
    const videoId = getYouTubeId(videoUrl);
    if (!videoId) {
      console.log('❌ Invalid YouTube URL');
      return;
    }
    
    console.log(`🎬 Fetching preview for video: ${videoId}`);
    const transcript = await YoutubeTranscript.fetchTranscript(videoId);
    
    console.log(`📊 Total segments available: ${transcript.length}`);
    console.log('\n📝 PREVIEW (First 10 segments):');
    console.log('-'.repeat(60));
    
    transcript.slice(0, 10).forEach((item, index) => {
      const timestamp = Math.floor(item.offset);
      const minutes = Math.floor(timestamp / 60);
      const seconds = timestamp % 60;
      const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`;
      console.log(`${index + 1}. [${timeString}] ${item.text}`);
    });
    
    if (transcript.length > 10) {
      console.log(`\n... and ${transcript.length - 10} more segments`);
      console.log('\n💡 Use the full fetcher to see all segments');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

const videoUrl = process.argv[2];
if (!videoUrl) {
  console.log('Usage: node preview-fetcher.js "YOUTUBE_URL"');
  process.exit(1);
}

previewTranscript(videoUrl);