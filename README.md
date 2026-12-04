# 🐷 돼지 비서 (독립 앱 버전)

> 내 돈은 내 비서가 지킨다

Claude 안에서 만들었던 돼지 비서를 **내 컴퓨터와 내 서버에서 돌아가는 앱**으로 옮긴 프로젝트예요.

## 폴더 구조

```
pig-secretary/
├─ public/              ← 화면 (브라우저에 보이는 것)
│  ├─ index.html        ← 앱 전체 (디자인, 계산, 캘린더, 가계부, 비서 규칙)
│  ├─ claude-shim.js    ← "Claude 대신" AI를 우리 서버로 연결해주는 파일
│  ├─ fonts/            ← 갈무리 도트 폰트 (SIL 오픈 폰트 라이선스)
│  └─ thumb.png         ← 아이콘
├─ lib/claude.js        ← Claude API 부르는 코드 (API 키는 여기서만 씀)
├─ api/chat.js          ← 배포(Vercel)용 서버 함수
├─ server.js            ← 내 컴퓨터에서 돌려보는 서버
└─ .env.example         ← API 키 넣는 파일 예시
```

## 1단계: 내 컴퓨터에서 돌려보기

1. **Node.js 설치**: https://nodejs.org 에서 LTS 버전을 설치해요.
2. 이 폴더를 압축 풀고, 폴더 안에서 터미널을 열어요.
   - 윈도우: 폴더 주소창에 `cmd` 입력 후 엔터
   - 맥: 폴더를 우클릭 → "폴더에서 새로운 터미널"
3. **API 없이 화면만 먼저 보기 (테스트 모드)**
   - 윈도우: `set MOCK=1` 엔터 → `node server.js` 엔터
   - 맥: `npm run mock`
   - 브라우저에서 http://localhost:3000 을 열면 앱이 떠요. 비서는 "(테스트 모드)"라고만 대답해요.
4. **진짜 AI 연결하기**
   1. Claude Console(https://platform.claude.com)에 가입하고 결제 수단을 등록한 뒤 **API 키**를 만들어요.
   2. `.env.example` 파일을 복사해서 이름을 `.env` 로 바꿔요.
   3. `.env` 안의 `여기에_내_API_키` 자리에 내 키를 붙여넣어요.
   4. `node server.js` 실행 → http://localhost:3000

⚠️ **API 키는 비밀번호랑 같아요.** `.env` 파일은 친구한테 보내거나 깃허브에 올리면 안 돼요.

## 지금 상태 (1단계)

| 기능 | 상태 |
|---|---|
| 화면, 캘린더, 가계부, 테마, 레벨 | ✅ 그대로 동작 |
| 돼지 비서·앵무 팀장 대화 | ✅ Claude API (대화: Sonnet 5.5, 카테고리 분류: Haiku 5.5) |
| 기록 저장 | 🔸 지금은 **이 브라우저에만** 저장 (2단계에서 Firebase로 계정 저장) |
| 로그인 | ❌ 2단계 |

## 바탕화면 바로가기

`돼지비서 켜기.bat` 우클릭 → 보내기 → 바탕 화면에 바로 가기 만들기. 더블클릭하면 서버를 켜고 앱을 열어요. 다 쓰면 검은 창을 닫아요.

## 업데이트할 때

새 버전을 받으면 `.env` 파일만 새 폴더로 옮기면 돼요.

## 내 마음대로 고치는 법

| 고치고 싶은 것 | 파일 | 찾을 단어 |
|---|---|---|
| 돼지 비서 말투·규칙 | `public/index.html` | `너는 대학생 사용자의 돈 관리 비서` |
| 앵무 팀장 말투·규칙 | `public/index.html` | `너는 "앵무 팀장"` |
| 사용하는 AI 모델 | `public/claude-shim.js` | `SONNET`, `HAIKU` |
| 돼지 그림 (도트) | `public/index.html` | `const PIG=` (글자 하나 = 픽셀 하나) |
| 배경 테마 | `public/index.html` | `const THEMES=` |
| 레벨 이름 | `public/index.html` | `const LV=` |
| 말풍선 알림 문구 | `public/index.html` | `function brief` |

파일을 고치고 저장한 다음 브라우저를 새로고침하면 바로 반영돼요. 서버 쪽 파일(`server.js`, `lib/`)을 고쳤으면 서버를 껐다 켜요.

## 다음 단계

- **2단계**: Firebase로 로그인 + 기록을 계정에 저장 (폰·노트북 같이 쓰기)
- **3단계**: Vercel에 배포 → 링크로 누구나 사용. 사용량 제한도 같이 걸어서 API 요금 폭탄 막기
- **4단계 (선택)**: 폰 홈 화면 앱(PWA)이나 앱스토어 앱으로 만들기

## 라이선스 참고

- 폰트: 갈무리(Galmuri) © Lee Minseo, SIL Open Font License 1.1 (`public/fonts/Galmuri-OFL.md`)
