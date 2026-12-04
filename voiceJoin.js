const { Client } = require('discord.js-selfbot-v13');

// ===== لێرە تۆکنی ئەکاونتەکان و ئایدی چەناڵ دابنێ =====
const TOKENS = [
  process.env.TOKEN_1 || 'TOKEN_Y_AKAWNTI_YAKAM',
  process.env.TOKEN_2 || 'TOKEN_Y_AKAWNTI_DUWAM',
].filter((t) => t && !t.startsWith('TOKEN_Y_'));

const CHANNEL_ID = process.env.CHANNEL_ID || 'PUT_VOICE_CHANNEL_ID_HERE';
// =========================================================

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
      console.log(`[Account ${index + 1}] چەناڵی ڤۆیس نەدۆزرایەوە!`);
      client.destroy();
      return;
    }

    await connectToVoice(channel);
  });

  // ئەگەر لە ڤۆیس دەرچوو یان پچڕا، دووبارە هەوڵی چوونەوەی دەدات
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

if (TOKENS.length === 0) {
  console.log('هیچ تۆکنێکی دروست نەدۆزرایەوە! TOKEN_1 / TOKEN_2 دابنێ.');
} else {
  TOKENS.forEach((token, i) => {
    setTimeout(() => {
      joinVoiceForToken(token, i);
    }, i * 3000); // ٣ چرکە جیاوازی نێوان هەر ئەکاونتێک
  });
}
