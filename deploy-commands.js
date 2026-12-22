require('dotenv').config();

const { REST, Routes, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

const required = ['DISCORD_TOKEN', 'CLIENT_ID', 'GUILD_ID'];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`[설정 오류] .env에 ${key} 값이 없습니다.`);
    process.exit(1);
  }
}

const commands = [
  new SlashCommandBuilder()
    .setName('패널전송')
    .setDescription('설정된 역할 선택 패널을 지정된 채널에 전송합니다.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .toJSON()
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log('서버 슬래시 명령어 등록 완료: /패널전송');
  } catch (error) {
    console.error('명령어 등록 실패:', error);
    process.exit(1);
  }
})();
