let autoTyping = false;
const settings = require("./settings");
const { exec } = require("child_process");
const fs = require("fs");
const axios = require("axios");
const yts = require("yt-search");
const startTime = Date.now();

function runtime() {
  const seconds = Math.floor((Date.now() - startTime) / 1000);

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return `${days}d ${hours}h ${minutes}m ${secs}s`;
}


module.exports = async (sock, m) => {

  const text = m.message?.conversation ||
               m.message?.extendedTextMessage?.text || "";

  if (!text.startsWith(".")) return;

  const command = text.slice(1).trim().split(" ")[0].toLowerCase();

  switch(command) {

 
  case "autotyping": { 

    autoTyping = !autoTyping;

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`⌨️ AUTO TYPING

Status: ${autoTyping ? "ON ✅" : "OFF ❌"}`
      }
    );

    
    break;
}


    case "autoread": {

  const option = text.split(" ")[1];

  if (!option) {
    return sock.sendMessage(
      m.key.remoteJid,
      { text: "Usage: .autoread on/off" }
    );
  }

  settings.autoread = option === "on";

  await sock.sendMessage(
    m.key.remoteJid,
    {
      text: `✅ Auto Read ${settings.autoread ? "Enabled" : "Disabled"}`
    }
  );

  break;
}
      
      case "video": {

  const query = text.split(" ").slice(1).join(" ");

  if (!query) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "🎬 Example:\n.video funny video"
      }
    );
  }


  try {

    const search = await yts(query);

    const video = search.videos[0];


    if (!video) {
      return sock.sendMessage(
        m.key.remoteJid,
        {
          text: "❌ Video not found."
        }
      );
    }


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`🎬 TECHX-MD VIDEO

📌 Title: ${video.title}
👤 Author: ${video.author.name}
⏱️ Duration: ${video.timestamp}

🔗 ${video.url}

⏳ Preparing video...`
      }
    );


  } catch (err) {

    console.log(err);

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ Video search failed."
      }
    );

  }


  break;
}
      
      case "song": {

  const query = text.split(" ").slice(1).join(" ");

  if (!query) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "🎵 Example:\n.song Alan Walker Faded"
      }
    );
  }


  const file = `song_${Date.now()}.mp3`;


  await sock.sendMessage(
    m.key.remoteJid,
    {
      text: "⬇️ Downloading song..."
    }
  );


  exec(
    `yt-dlp -x --audio-format mp3 -o "${file}" "ytsearch1:${query}"`,
    async (error) => {


      if (error) {

        console.log(error);

        return sock.sendMessage(
          m.key.remoteJid,
          {
            text: "❌ Download failed."
          }
        );

      }


      await sock.sendMessage(
        m.key.remoteJid,
        {
          audio: fs.readFileSync(file),
          mimetype: "audio/mpeg",
          fileName: file
        }
      );


      fs.unlinkSync(file);

    }
  );


  break;
}
      
      case "play": {

  const query = text.split(" ").slice(1).join(" ");

  if (!query) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "🎵 Example:\n.play Faded Alan Walker"
      }
    );
  }


  try {

    const result = await yts(query);

    const video = result.videos[0];


    if (!video) {
      return sock.sendMessage(
        m.key.remoteJid,
        {
          text: "❌ Song not found."
        }
      );
    }


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`🎵 TECHX-MD PLAY

📌 Title: ${video.title}
👤 Author: ${video.author.name}
⏱️ Duration: ${video.timestamp}

🔗 ${video.url}`
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ Search failed."
      }
    );

  }
break;
}


case "unmute": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ This command works in groups only."
      }
    );
  }


  try {

    await sock.groupSettingUpdate(
      m.key.remoteJid,
      "not_announcement"
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`🔓 Group Unmuted

Everyone can send messages now.`
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
"❌ Failed to unmute group. Make sure I am admin."
      }
    );

  }


  break;
}
          
          case "mute": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ This command works in groups only."
      }
    );
  }


  try {

    await sock.groupSettingUpdate(
      m.key.remoteJid,
      "announcement"
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`🔒 Group Muted

Only admins can send messages now.`
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
"❌ Failed to mute group. Make sure I am admin."
      }
    );

  }


  break;
}
          
          case "link": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ This command works in groups only."
      }
    );
  }


  try {

    const code = await sock.groupInviteCode(
      m.key.remoteJid
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text:
`🔗 *GROUP INVITE LINK*

https://chat.whatsapp.com/${code}`
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ I need to be admin to get the group link."
      }
    );

  }


  break;
}
          
          case "hidetag": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ This command works in groups only."
      }
    );
  }


  const groupMetadata = await sock.groupMetadata(
    m.key.remoteJid
  );


  const participants = groupMetadata.participants.map(
    p => p.id
  );


  const message =
    text.split(" ").slice(1).join(" ") ||
    "📢 Attention everyone";


  await sock.sendMessage(
    m.key.remoteJid,
    {
      text: message,
      mentions: participants
    }
  );


  break;
}
      
      case "demote": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ This command works in groups only." }
    );
  }


  const mentioned =
    m.message.extendedTextMessage?.contextInfo?.mentionedJid;


  if (!mentioned || mentioned.length === 0) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "⚠️ Mention the admin you want to remove.\n\nExample:\n.demote @user"
      }
    );
  }


  try {

    await sock.groupParticipantsUpdate(
      m.key.remoteJid,
      mentioned,
      "demote"
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "✅ Admin removed successfully."
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ Failed to remove admin."
      }
    );

  }


  break;
}
      
      case "promote": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ This command works in groups only." }
    );
  }


  const mentioned =
    m.message.extendedTextMessage?.contextInfo?.mentionedJid;


  if (!mentioned || mentioned.length === 0) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "⚠️ Mention the member.\n\nExample:\n.promote @user"
      }
    );
  }


  try {

    await sock.groupParticipantsUpdate(
      m.key.remoteJid,
      mentioned,
      "promote"
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "✅ Member promoted to admin."
      }
    );


  } catch (err) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ Failed to promote member."
      }
    );

  }


  break;
}
      
      case "add": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ Group command only." }
    );
  }


  const number = text.split(" ")[1];


  if (!number) {
    return sock.sendMessage(
      m.key.remoteJid,
      {
        text: "⚠️ Use:\n.add 263xxxxxxxxx"
      }
    );
  }


  const jid = number.replace(/[^0-9]/g, "") + "@s.whatsapp.net";


  try {

    await sock.groupParticipantsUpdate(
      m.key.remoteJid,
      [jid],
      "add"
    );


    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "✅ Member added successfully."
      }
    );


  } catch (e) {

    await sock.sendMessage(
      m.key.remoteJid,
      {
        text: "❌ Failed to add member."
      }
    );

  }


  break;
}
      
      case "kick": {

  if (!m.key.remoteJid.endsWith("@g.us")) {
    return await sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ This command can only be used in groups." }
    );
  }

  const group = await sock.groupMetadata(m.key.remoteJid);

  const botNumber = sock.user.id.split(":")[0] + "@s.whatsapp.net";

  const isBotAdmin = group.participants.find(
    p => p.id === botNumber
  )?.admin;

  if (!isBotAdmin) {
    return await sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ I must be an admin to kick members." }
    );
  }

  const sender = m.key.participant || m.key.remoteJid;

  const isSenderAdmin = group.participants.find(
    p => p.id === sender
  )?.admin;

  if (!isSenderAdmin) {
    return await sock.sendMessage(
      m.key.remoteJid,
      { text: "❌ Only group admins can use this command." }
    );
  }

  const mentioned =
    m.message.extendedTextMessage?.contextInfo?.mentionedJid;

  if (!mentioned || mentioned.length === 0) {
    return await sock.sendMessage(
      m.key.remoteJid,
      { text: "⚠️ Mention the member you want to kick.\n\nExample:\n.kick @user" }
    );
  }

  await sock.groupParticipantsUpdate(
    m.key.remoteJid,
    mentioned,
    "remove"
  );

  await sock.sendMessage(
    m.key.remoteJid,
    {
      text: "✅ Member removed successfully."
    }
  );

  break;
}
  
  
    case "speed":

  const start = Date.now();

  await sock.sendMessage(
    m.key.remoteJid,
    {
      text: "⚡ Checking speed..."
    }
  );

  const end = Date.now();

  await sock.sendMessage(
    m.key.remoteJid,
    {
      text:
`🚀 TECHX-MD SPEED

⚡ Response: ${end - start}ms
✅ Status: Online`
    }
  );

break;
  
  case "runtime":

  await sock.sendMessage(
    m.key.remoteJid,
    {
      text:
`⏱️ TECHX-MD RUNTIME

🤖 Online Time:
${runtime()}

✅ Status: Active`
    }
  );

break;


    case "ping":

      await sock.sendMessage(
        m.key.remoteJid,
        {
          text: "🏓 Pong!"
        }
      );

      console.log("✅ Ping replied");
      break;



    case "alive":

      await sock.sendMessage(
        m.key.remoteJid,
        {
          text: "🤖 TechX-MD is online ✅"
        }
      );

      console.log("✅ Alive replied");
      break;



    case "owner":

      await sock.sendMessage(
        m.key.remoteJid,
        {
          text: "👑 Owner: Kelly"
        }
      );

      console.log("✅ Owner replied");
      break;



    case "menu":

await sock.sendMessage(
  m.key.remoteJid,
  {
    text:
`╭━━━〔 🚀 𝙏𝙀𝘾𝙃𝙓-𝙈𝘿 𝙑2 〕━━━╮
┃
┃ 🤖 𝘽𝙊𝙏 : 𝙏𝙀𝘾𝙃𝙓-𝙈𝘿
┃ 👑 𝙊𝙒𝙉𝙀𝙍 : 𝙆𝙀𝙇𝙇𝙔
┃ 📦 𝙑𝙀𝙍𝙎𝙄𝙊𝙉 : 2.0.0
┃ ⚡ 𝙎𝙏𝘼𝙏𝙐𝙎 : 𝙊𝙉𝙇𝙄𝙉𝙀
┃
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🤖 𝘼𝙄 𝘾𝙈𝘿𝙎 〕━━╮
┃ 🧠 .ai
┃ 🤖 .gpt
┃ ❓ .ask
┃ 💻 .code
┃ 🖼️ .img
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 👥 𝙂𝙍𝙊𝙐𝙋 〕━━╮
┃ 👥 .tagall
┃ 🔔 .hidetag
┃ 🚫 .kick
┃ ➕ .add
┃ 👑 .promote
┃ 🔻 .demote
┃ 🔗 .link
┃ 🔒 .mute
┃ 🔓 .unmute
┃ 📋 .groupinfo
┃ 📌 .inviteinfo
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 👑 𝙊𝙒𝙉𝙀𝙍 〕━━╮
┃ 🔄 .restart
┃ 🛑 .shutdown
┃ 🚪 .leave
┃ 🔗 .join
┃ 🚫 .block
┃ ✅ .unblock
┃ 📢 .broadcast
┃ 🖼️ .setppbot
┃ ✏️ .setname
┃ 📝 .setbio
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🎨 𝙎𝙏𝙄𝘾𝙆𝙀𝙍 〕━━╮
┃ 🖼️ .sticker
┃ 🔄 .toimg
┃ ✏️ .take
┃ 😎 .qc
┃ 😀 .emojimix
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🌍 𝙐𝙏𝙄𝙇𝙄𝙏𝙔 〕━━╮
┃ 🌦️ .weather
┃ 🌐 .translate
┃ ⏰ .time
┃ 🧮 .calc
┃ 📖 .dictionary
┃ 🔳 .qr
┃ 🔍 .readqr
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 📱 𝙄𝙉𝙁𝙊 〕━━╮
┃ 🏓 .ping
┃ ⚡ .speed
┃ ⏱️ .runtime
┃ 👑 .owner
┃ 🤖 .alive
┃ 📊 .botinfo
┃ 💻 .system
┃ 🚀 .uptime
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🔍 𝙎𝙀𝘼𝙍𝘾𝙃 〕━━╮
┃ 🔎 .google
┃ 📚 .wikipedia
┃ 🐙 .github
┃ 📦 .npm
┃ 📱 .apk
┃ 📌 .pinterest
┃ 🖼️ .wallpaper
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🔐 𝙎𝙀𝘾𝙐𝙍𝙄𝙏𝙔 〕━━╮
┃ 🚨 .ban
┃ ♻️ .unban
┃ ⚠️ .warn
┃ ✅ .unwarn
┃ 🔄 .resetwarn
┃ 🔗 .antilink
┃ 🤖 .antibot
┃ 🛡️ .antispam
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 ⚙️ 𝘽𝙊𝙏 𝙎𝙀𝙏𝙏𝙄𝙉𝙂𝙎 〕━━╮
┃ 👁️ .autoread
┃ ⌨️ .autotyping
┃ 📱 .autostatus
┃ ❤️ .autoreact
┃ 👋 .welcome
┃ 👋 .goodbye
┃ 🔧 .prefix
┃ 🔥 .mode
╰━━━━━━━━━━━━━━━━━━╯


╭━━〔 🚀 𝙏𝙀𝘾𝙃𝙓-𝙈𝘿 〕━━╮
┃ ⚡ 𝙁𝙖𝙨𝙩 𝘼𝙣𝙙 𝙎𝙚𝙘𝙪𝙧𝙚
┃ 🔥 𝙋𝙧𝙚𝙢𝙞𝙪𝙢 𝙒𝘼 𝘽𝙤𝙩
╰━━━━━━━━━━━━━━━━━━╯
`
  }
);

break;



    default:

      await sock.sendMessage(
        m.key.remoteJid,
        {
          text: `❌ Unknown command: ${command}`
        }
      );

      break;

  }

};


