document.addEventListener('DOMContentLoaded', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: analyzePageText,
  }, (results) => {
    if (chrome.runtime.lastError) {
      document.getElementById('loading').textContent = "Cannot analyze this page.";
      console.error(chrome.runtime.lastError);
      return;
    }
    if (results && results[0]) {
      const wordCounts = results[0].result;
      renderWordCloud(wordCounts);
    }
  });
});

function analyzePageText() {
  const text = document.body.innerText;
  
  // A simple list of common English stop words plus symbols
  const stopWords = new Set(["a", "about", "above", "after", "again", "against", "all", "am", "an", "and", "any", "are", "aren't", "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but", "by", "can't", "cannot", "could", "couldn't", "did", "didn't", "do", "does", "doesn't", "doing", "don't", "down", "during", "each", "few", "for", "from", "further", "had", "hadn't", "has", "hasn't", "have", "haven't", "having", "he", "he'd", "he'll", "he's", "her", "here", "here's", "hers", "herself", "him", "himself", "his", "how", "how's", "i", "i'd", "i'll", "i'm", "i've", "if", "in", "into", "is", "isn't", "it", "it's", "its", "itself", "let's", "me", "more", "most", "mustn't", "my", "myself", "no", "nor", "not", "of", "off", "on", "once", "only", "or", "other", "ought", "our", "ours", "ourselves", "out", "over", "own", "same", "shan't", "she", "she'd", "she'll", "she's", "should", "shouldn't", "so", "some", "such", "than", "that", "that's", "the", "their", "theirs", "them", "themselves", "then", "there", "there's", "these", "they", "they'd", "they'll", "they're", "they've", "this", "those", "through", "to", "too", "under", "until", "up", "very", "was", "wasn't", "we", "we'd", "we'll", "we're", "we've", "were", "weren't", "what", "what's", "when", "when's", "where", "where's", "which", "while", "who", "who's", "whom", "why", "why's", "with", "won't", "would", "wouldn't", "you", "you'd", "you'll", "you're", "you've", "your", "yours", "yourself", "yourselves"]);
  
  // Extract words
  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || [];
  const counts = {};

  // Count frequencies
  words.forEach(word => {
    if (!stopWords.has(word)) {
      counts[word] = (counts[word] || 0) + 1;
    }
  });

  // Sort by count descending and take top 60
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 60);
}

function renderWordCloud(wordCounts) {
  const container = document.getElementById('wordcloud-container');
  const loading = document.getElementById('loading');
  loading.style.display = 'none';

  if (!wordCounts || wordCounts.length === 0) {
    container.innerHTML = "<p>No usable words found.</p>";
    return;
  }

  const maxCount = wordCounts[0][1];
  const minCount = wordCounts[wordCounts.length - 1][1];

  // Shuffle the array slightly so the biggest words aren't all concentrated at the start of the DOM list
  for (let i = wordCounts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wordCounts[i], wordCounts[j]] = [wordCounts[j], wordCounts[i]];
  }

  wordCounts.forEach(([word, count]) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.className = 'word';
    span.title = `Occurrences: ${count}`;
    
    // Scale font size from 12px to 42px
    const sizeRange = 30; 
    let size = 12;
    if (maxCount > minCount) {
        size += ((count - minCount) / (maxCount - minCount)) * sizeRange;
    } else {
        size = 20;
    }
    
    span.style.fontSize = `${size}px`;
    span.style.lineHeight = '1.1';
    
    // Assign a modern aesthetic color based on frequency
    // Larger words get more vibrant / darker colors, smaller ones a bit lighter 
    const hue = Math.floor(Math.random() * 360);
    const lightness = size > 24 ? '35%' : '50%';
    span.style.color = `hsl(${hue}, 75%, ${lightness})`;
    span.style.fontWeight = size > 26 ? 'bold' : 'normal';
    
    container.appendChild(span);
  });
}
