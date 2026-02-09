# 🏰 Tower Defense Game

JavaScript로 제작한 타워 디펜스 게임입니다.

## 🎮 게임 특징

### 주요 기능
- **Google 계정 연동**: Google OAuth를 통한 로그인 (게스트 모드도 지원)
- **타워 디펜스 게임플레이**: 위에서 내려오는 몬스터를 방어
- **코인 시스템**: 몬스터 처치 시 코인 획득
- **병사 배치**: 코인을 사용하여 다양한 병사 배치
- **난이도 증가**: 웨이브가 진행될수록 몬스터 강화

### 병사 종류
1. **⚔️ 검사** (50 코인)
   - HP: 1-3
   - 공격력: 1
   - 사거리: 짧음 (50)
   - 공격속도: 보통

2. **🏹 궁수** (100 코인)
   - HP: 4-6
   - 공격력: 2
   - 사거리: 중간 (150)
   - 공격속도: 빠름

3. **💣 대포병** (200 코인)
   - HP: 7-10
   - 공격력: 3
   - 사거리: 길음 (200)
   - 공격속도: 느림

### 게임 규칙
- 초기 체력: 100
- 초기 코인: 100
- 몬스터가 하단에 도달하면 플레이어 체력 감소
- 몬스터 처치 시 10코인 획득
- 10마리 처치마다 웨이브 증가
- 웨이브가 올라갈수록 몬스터 체력과 공격력 증가
- 플레이어 체력이 0이 되면 게임 오버

## 🚀 실행 방법

### 1. 파일 실행
```bash
# 브라우저에서 defense-game.html 파일을 열기
open defense-game.html
```

### 2. Google 로그인 설정 (선택사항)
Google 계정 연동을 사용하려면:

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속
2. 새 프로젝트 생성
3. "API 및 서비스" > "사용자 인증 정보" 이동
4. "OAuth 2.0 클라이언트 ID" 생성
5. 승인된 JavaScript 원본에 `http://localhost` 추가
6. `defense-game.html` 파일의 `YOUR_GOOGLE_CLIENT_ID`를 발급받은 클라이언트 ID로 교체

```html
<div id="g_id_onload"
     data-client_id="여기에_클라이언트_ID_입력"
     data-callback="handleCredentialResponse">
</div>
```

**참고**: Google 로그인 없이도 "게스트로 시작하기" 버튼으로 바로 플레이 가능합니다.

## 🎯 게임 컨트롤

- **병사 배치**: 병사 버튼 클릭 → 게임 필드 클릭
- **일시정지**: ⏸️ 버튼 클릭
- **게임 속도 조절**: ⏩ 버튼으로 1x, 1.5x, 2x 전환
- **재시작**: 게임 오버 후 "다시 시작" 버튼

## 📱 모바일 대응

게임은 데스크톱 브라우저에 최적화되어 있지만, 모바일에서도 플레이 가능합니다.

### PWA로 모바일에 설치하기

#### Android
1. Chrome 브라우저에서 게임 실행
2. 우측 상단 메뉴 (⋮) 클릭
3. "홈 화면에 추가" 선택
4. 홈 화면에서 앱처럼 실행 가능

#### iOS
1. Safari 브라우저에서 게임 실행
2. 공유 버튼 (↑) 탭
3. "홈 화면에 추가" 선택
4. 홈 화면에서 앱처럼 실행 가능

### 네이티브 앱으로 변환 (고급)

더 완전한 앱 경험을 원한다면:

1. **Cordova 사용**
```bash
npm install -g cordova
cordova create DefenseGame com.example.defensegame DefenseGame
cd DefenseGame
# www 폴더에 게임 파일 복사
cordova platform add android
cordova build android
```

2. **Capacitor 사용**
```bash
npm install @capacitor/core @capacitor/cli
npx cap init
npx cap add android
npx cap copy
npx cap open android
```

## 🛠 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Canvas API**: 게임 렌더링
- **Google Identity Services**: OAuth 로그인
- **PWA**: 모바일 설치 지원

## 📝 게임 팁

1. 초반에는 저렴한 검사로 방어선 구축
2. 코인이 모이면 궁수와 대포병으로 업그레이드
3. 병사를 전략적으로 배치 (사거리 고려)
4. 웨이브가 높아지면 강력한 병사 위주로 배치
5. 일시정지를 활용하여 전략 수립

## 🎨 커스터마이징

게임을 원하는 대로 수정할 수 있습니다:

- `defense-game.js`의 `GAME_CONFIG` 객체에서 게임 밸런스 조정
- `defense-style.css`에서 디자인 변경
- 병사/몬스터 아이콘 변경 (이모지 또는 이미지)

## 📄 라이선스

이 프로젝트는 교육 목적으로 제작되었습니다.
