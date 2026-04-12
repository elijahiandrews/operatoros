import { YoutubeTranscript } from 'youtube-transcript';
import fs from 'fs';

async function main() {
  const url = 'https://www.youtube.com/watch?v=gcuR_-rzlDw';
  try {
    console.log("Fetching transcript...");
    const transcript = await YoutubeTranscript.fetchTranscript(url);
    const text = transcript.map(t => t.text).join(' ');
    fs.writeFileSync('transcript.txt', text);
    console.log(`Saved transcript of length ${text.length}`);
  } catch (err) {
    console.error("Failed to fetch:", err);
  }
}
main();
