# Discord 역할 선택 패널 봇

Discord Components V2 패널에 버튼 두 개를 표시하고, 사용자가 마지막으로 선택한 버튼에 해당하는 역할만 보유하도록 관리하는 단일 기능 봇입니다.

## 동작 방식

- `/패널전송` 명령어로 지정한 채널에 Components V2 패널을 전송합니다.
- 첫 번째 버튼을 누르면 `ROLE_ONE_ID` 역할을 지급하고 `ROLE_TWO_ID` 역할을 제거합니다.
- 두 번째 버튼을 누르면 `ROLE_TWO_ID` 역할을 지급하고 `ROLE_ONE_ID` 역할을 제거합니다.
- 이미 선택한 버튼을 다시 누르면 역할 상태는 그대로 유지됩니다.
- 패널 전송 명령어는 서버 관리자만 사용할 수 있습니다.
- 버튼 응답은 누른 사용자에게만 보입니다.

## 준비물

- Node.js 20 이상
- Discord Developer Portal에서 만든 봇 애플리케이션
- 봇을 초대할 서버의 관리자 권한

## 설치

1. 압축을 푼 폴더에서 터미널을 엽니다.
2. 의존성을 설치합니다.

```bash
npm install
```

3. `.env.example` 파일을 복사하고 파일명을 `.env`로 변경합니다.
4. `.env` 안의 값을 본인 서버에 맞게 입력합니다.

## .env 설정

| 변수 | 설명 |
|---|---|
| `DISCORD_TOKEN` | 봇 토큰 |
| `CLIENT_ID` | Discord 애플리케이션 ID |
| `GUILD_ID` | 명령어를 등록할 서버 ID |
| `PANEL_CHANNEL_ID` | 패널을 전송할 텍스트 채널 ID |
| `ROLE_ONE_ID` | 첫 번째 버튼이 지급할 역할 ID |
| `ROLE_TWO_ID` | 두 번째 버튼이 지급할 역할 ID |
| `PANEL_TITLE` | 패널 제목 |
| `PANEL_DESCRIPTION` | 패널 안내 문구 |
| `BUTTON_ONE_LABEL` | 첫 번째 버튼 문구 |
| `BUTTON_TWO_LABEL` | 두 번째 버튼 문구 |
| `PANEL_ACCENT_COLOR` | 패널 강조 색상 (예: `5865F2`) |

## Discord 봇 설정

Developer Portal의 Bot 설정에서 **Server Members Intent**를 활성화하세요.

봇을 서버에 초대할 때 다음 권한이 필요합니다.

- View Channels
- Send Messages
- Use Application Commands
- Manage Roles

봇의 역할을 서버 역할 목록에서 두 선택 역할보다 위로 올려야 합니다. 봇은 자신의 최고 역할보다 높거나 같은 역할을 지급하거나 제거할 수 없습니다.

## 슬래시 명령어 등록

`.env` 설정을 완료한 뒤 아래 명령어를 실행합니다.

```bash
npm run deploy
```

정상적으로 등록되면 서버에서 `/패널전송` 명령어를 사용할 수 있습니다.

## 봇 실행

```bash
npm start
```

## 보안 및 주의사항

- `.env` 파일과 봇 토큰을 다른 사람에게 공유하지 마세요.
- `.env`는 `.gitignore`에 등록되어 있어 Git에 올라가지 않습니다.
- 역할 ID 두 개는 반드시 서로 달라야 합니다.
- 이 프로젝트는 단일 서버 설정을 기준으로 합니다. 다른 서버에서 사용하려면 `.env`의 서버 및 채널/역할 ID를 바꾸고 명령어를 다시 등록하세요.
- 역할 지급/제거 기록은 콘솔에 오류가 발생한 경우에만 출력됩니다.
