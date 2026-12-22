
require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  PermissionFlagsBits,
  MessageFlags,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');

const config = {
  token: process.env.DISCORD_TOKEN,
  guildId: process.env.GUILD_ID,
  channelId: process.env.PANEL_CHANNEL_ID,
  roleOneId: process.env.ROLE_ONE_ID,
  roleTwoId: process.env.ROLE_TWO_ID,

  titleKo: process.env.PANEL_TITLE_KO || '역할 선택 안내',
  titleEn: process.env.PANEL_TITLE_EN || 'Role Selection Guide',

  introKo: process.env.PANEL_INTRO_KO || '안녕하세요!',
  introEn: process.env.PANEL_INTRO_EN || 'Welcome!',

  descriptionKo: process.env.PANEL_DESCRIPTION_KO || '아래 버튼을 눌러 원하는 역할을 선택해 주세요.',
  descriptionEn: process.env.PANEL_DESCRIPTION_EN || 'Please select your preferred role using the buttons below.',

  detailKo: process.env.PANEL_DETAIL_KO || '선택한 역할은 즉시 지급됩니다.',
  detailEn: process.env.PANEL_DETAIL_EN || 'Your selected role will be assigned immediately.',

  noticeKo: process.env.PANEL_NOTICE_KO || '다른 버튼을 선택하면 기존 역할은 자동으로 교체됩니다.',
  noticeEn: process.env.PANEL_NOTICE_EN || 'Selecting another option will automatically replace your previous role.',

  buttonOneLabel: process.env.BUTTON_ONE_LABEL || '한국 사용자 | Korean',
  buttonTwoLabel: process.env.BUTTON_TWO_LABEL || '해외 사용자 | Global',

  accentColor: Number.parseInt(
    (process.env.PANEL_ACCENT_COLOR || '5865F2').replace('#', ''),
    16
  )
};

const required = [
  'DISCORD_TOKEN',
  'GUILD_ID',
  'PANEL_CHANNEL_ID',
  'ROLE_ONE_ID',
  'ROLE_TWO_ID'
];

const missing = required.filter(key => !process.env[key]);

if (missing.length) {
  console.error(`[설정 오류] .env 누락: ${missing.join(', ')}`);
  process.exit(1);
}

if (config.roleOneId === config.roleTwoId) {
  console.error('두 역할 ID는 서로 달라야 합니다.');
  process.exit(1);
}

const BUTTON_ONE_ID = 'role_panel:one';
const BUTTON_TWO_ID = 'role_panel:two';

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

function addSeparator(container) {
  container.addSeparatorComponents(
    new SeparatorBuilder()
      .setDivider(true)
      .setSpacing(SeparatorSpacingSize.Large)
  );
}

function buildPanel() {
  const container = new ContainerBuilder()
    .setAccentColor(
      Number.isFinite(config.accentColor)
        ? config.accentColor
        : 0x5865F2
    );

  // Header
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `# ${config.titleKo}\n## ${config.titleEn}`
    )
  );

  addSeparator(container);

  // Korean Section
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `## ${config.introKo}\n\n` +
      `**${config.descriptionKo}**\n\n` +
      `${config.detailKo}\n\n` +
      `> **안내**\n` +
      `> ${config.noticeKo}`
    )
  );

  addSeparator(container);

  // English Section
  container.addTextDisplayComponents(
    new TextDisplayBuilder().setContent(
      `## ${config.introEn}\n\n` +
      `**${config.descriptionEn}**\n\n` +
      `${config.detailEn}\n\n` +
      `> **NOTICE**\n` +
      `> ${config.noticeEn}`
    )
  );

  addSeparator(container);

  // Buttons
  container.addActionRowComponents(
    new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(BUTTON_ONE_ID)
        .setLabel(config.buttonOneLabel)
        .setEmoji('🇰🇷')
        .setStyle(ButtonStyle.Primary),

      new ButtonBuilder()
        .setCustomId(BUTTON_TWO_ID)
        .setLabel(config.buttonTwoLabel)
        .setEmoji('🌐')
        .setStyle(ButtonStyle.Secondary)
    )
  );

  return container;
}

client.once('ready', () => {
  console.log(`로그인 완료: ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  try {
    // Panel Command
    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === '패널전송'
    ) {
      if (!interaction.memberPermissions?.has(
        PermissionFlagsBits.Administrator
      )) {
        return interaction.reply({
          content: '관리자만 사용할 수 있습니다.',
          flags: MessageFlags.Ephemeral
        });
      }

      if (interaction.guildId !== config.guildId) {
        return interaction.reply({
          content: '설정된 서버에서만 사용할 수 있습니다.',
          flags: MessageFlags.Ephemeral
        });
      }

      const channel = await client.channels.fetch(config.channelId);

      if (!channel?.isTextBased() || !channel.guild) {
        return interaction.reply({
          content: '패널 채널을 찾을 수 없습니다.',
          flags: MessageFlags.Ephemeral
        });
      }

      if (channel.guild.id !== config.guildId) {
        return interaction.reply({
          content: '패널 채널의 서버가 설정과 일치하지 않습니다.',
          flags: MessageFlags.Ephemeral
        });
      }

      await channel.send({
        components: [buildPanel()],
        flags: MessageFlags.IsComponentsV2,
        allowedMentions: { parse: [] }
      });

      return interaction.reply({
        content: '역할 선택 안내 패널을 전송했습니다.',
        flags: MessageFlags.Ephemeral
      });
    }

    // Role Buttons
    if (!interaction.isButton()) return;

    const isFirst = interaction.customId === BUTTON_ONE_ID;
    const isSecond = interaction.customId === BUTTON_TWO_ID;

    if (!isFirst && !isSecond) return;

    if (
      !interaction.inGuild() ||
      interaction.guildId !== config.guildId
    ) {
      return interaction.reply({
        content: '설정된 서버에서만 사용할 수 있습니다.',
        flags: MessageFlags.Ephemeral
      });
    }

    await interaction.deferReply({
      flags: MessageFlags.Ephemeral
    });

    const guild = interaction.guild;
    const member = await guild.members.fetch(interaction.user.id);
    const botMember = await guild.members.fetchMe();

    const selectedRoleId = isFirst
      ? config.roleOneId
      : config.roleTwoId;

    const otherRoleId = isFirst
      ? config.roleTwoId
      : config.roleOneId;

    const selectedRole = await guild.roles.fetch(selectedRoleId);
    const otherRole = await guild.roles.fetch(otherRoleId);

    if (!selectedRole || !otherRole) {
      return interaction.editReply(
        '설정된 역할을 찾을 수 없습니다.'
      );
    }

    if (!botMember.permissions.has(
      PermissionFlagsBits.ManageRoles
    )) {
      return interaction.editReply(
        '봇에 역할 관리 권한이 없습니다.'
      );
    }

    if (
      selectedRole.position >= botMember.roles.highest.position ||
      otherRole.position >= botMember.roles.highest.position
    ) {
      return interaction.editReply(
        '봇의 최고 역할을 선택 역할보다 위로 올려주세요.'
      );
    }

    if (!member.roles.cache.has(selectedRoleId)) {
      await member.roles.add(
        selectedRoleId,
        '역할 선택 패널'
      );
    }

    if (member.roles.cache.has(otherRoleId)) {
      await member.roles.remove(
        otherRoleId,
        '다른 역할 선택'
      );
    }

    return interaction.editReply(
      `**${selectedRole.name}** 역할이 적용되었습니다.`
    );

  } catch (error) {
    console.error('상호작용 오류:', error);

    const message =
      '처리 중 오류가 발생했습니다. 관리자에게 문의하세요.';

    if (interaction.deferred || interaction.replied) {
      await interaction.editReply(message).catch(() => { });
    } else {
      await interaction.reply({
        content: message,
        flags: MessageFlags.Ephemeral
      }).catch(() => { });
    }
  }
});

client.login(config.token);

const startStatusServer = require('./status');

// 기존 client 생성 코드 아래에 추가
startStatusServer(client);