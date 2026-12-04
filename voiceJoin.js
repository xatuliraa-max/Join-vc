const { Client } = require('discord.js-selfbot-v13');

// تۆکنەکان و ئایدی ڤۆیس چەناڵ لە Secrets یان لێرە دەخوێنێتەوە
const TOKENS = [
  process.env.TOKEN_1 || '',
  process.env.TOKEN_2 || '',
].map((t) => (t ? t.trim() : '')).filter(Boolean);

const CHANNEL_ID = (process.env.CHANNEL_ID || '').trim();

async function joinVoiceForToken(token, index) {
  const client = new Client({
    checkUpdate: false,
  });

  async function connectToVoice(channel) {
    try {
      await client.voice.joinChannel(channel, {
        selfMute: false,   // ئەگەر مایکت داخراو دەوێت بیکە بە true
        selfDeaf: false,  // ئەگەر گوێگرتنت داخراو دەوێت بیکە بە true
        selfVideo: false,
      });
      console.log(`[Account ${index + 1}] بەسترایەوە بە ڤۆیس: ${channel.name}`);
    } catch (err) {
      console.error(`[Account ${index + 1}] هەڵە لە چوونە ناو ڤۆیس:`, err.message);
    }
  }

  client.once('ready', async () => {
    console.log(`[Account ${index + 1}] چوویتە ژوورەوە وەک ${client.user.tag}`);

    const channel = await client.channels.fetch(CHANNEL_ID).catch(() => null);
    if (!channel || !channel.isVoice()) {
      console.log(`[Account ${index + 1}] چەناڵی ڤۆیس نەدۆزرایەوە! دڵنیابە CHANNEL_ID ڕاستە و ئەکاونتەکە لە سێرڤەرەکەدایە.`);
      client.destroy();
      return;
    }

    await connectToVoice(channel);
  });

  client.on('voiceStateUpdate', async (oldState, newState) => {
    if (!client.user || oldState.id !== client.user.id) return;

    if (oldState.channelId === CHANNEL_ID && newState.channelId !== CHANNEL_ID) {
      console.log(`[Account ${index + 1}] لە ڤۆیس چووە دەرەوە، هەوڵی چوونەوەی دەدات...`);
      const channel = await client.channels.fetch(CHANNEL_ID).catch(() => null);
      if (channel && channel.isVoice()) {
        setTimeout(() => connectToVoice(channel), 3000);
      }
    }
  });

  client.login(token).catch((err) => {
    console.error(`[Account ${index + 1}] چوونە ژوورەوە سەرکەوتوو نەبوو:`, err.message);
  });
}

if (!CHANNEL_ID) {
  console.log('CHANNEL_ID نەدۆزرایەوە! لە GitHub Secrets دایبنێ.');
} else if (TOKENS.length === 0) {
  console.log('هیچ تۆکنێکی دروست نەدۆزرایەوە! TOKEN_1 لە GitHub Secrets دابنێ.');
} else {
  TOKENS.forEach((token, i) => {
    setTimeout(() => {
      joinVoiceForToken(token, i);
    }, i * 3000);
  });
}
