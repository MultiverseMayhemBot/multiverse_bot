const data = require('./data.json');

const WEBHOOK = process.env.DISCORD_WEBHOOK_URL;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function expand(str, depth = 0) {
  if (depth > 5) return str;
  return str.replace(/#(\w+)#/g, (match, key) => {
    const list = data[key];
    if (!list || !list.length) return match;
    return expand(pick(list), depth + 1);
  });
}

function convert(str) {
  const images = [];
  const text = str
    .replace(/\{img\s+([^}\s]+)\s*\}/g, (_, url) => {
      if (!images.includes(url)) images.push(url);
      return '';
    })
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([.,!?:;])/g, '$1')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
  return { text, images };
}

async function main() {
  const { text, images } = convert(expand(pick(data.origin)));

  const body = {
    content: text || '\u200b',
    embeds: images.slice(0, 4).map(url => ({
      url: 'https://discord.com',
      image: { url },
    })),
    allowed_mentions: { parse: [] },
  };

  const res = await fetch(WEBHOOK, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Discord error ${res.status}: ${await res.text()}`);
  console.log('Posted:', text, images);
}

main().catch(e => { console.error(e); process.exit(1); });; process.exit(1); });
