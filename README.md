# 조달 히어로즈 프로젝트

조달청의 역할과 공공조달 제도를 게임으로 알아볼 수 있는 웹 콘텐츠 모음입니다. 별도 설치 없이 HTML 게임을 브라우저에서 실행할 수 있으며, Electron 기반 Windows 앱도 제공합니다.

## 콘텐츠

`html/` 폴더의 HTML 파일을 브라우저에서 열어 실행하세요.

| 파일 | 콘텐츠 |
| --- | --- |
| `조달SOS.html` | 조달 상황별 선택 퀴즈 |
| `조달길잡이.html` | 조달 관련 내용을 익히는 퍼즐 게임 |
| `조달놀이터.html` | 여러 게임을 선택해 플레이하는 게임 모음 |
| `조달배달왕.html` | 배달 미션과 조달 퀴즈를 결합한 게임 |
| `조달히어로즈.html` | 턴제 로그라이크 게임 |

HTML 콘텐츠는 각 파일에 포함되어 있으므로 웹 서버나 패키지 설치 없이 실행할 수 있습니다.

## Electron 앱 실행

Windows에서 Node.js와 npm을 준비한 다음 프로젝트의 `exe/` 폴더에서 실행합니다.

```powershell
cd exe
npm ci
npm start
```

## Windows 실행 파일 빌드

```powershell
cd exe
npm ci
npm run build
```

빌드 결과는 `exe/JodalPlayground.exe`로 생성됩니다. Electron 앱의 시작 화면과 설정은 `exe/index.html`, 앱 창 설정은 `exe/main.js`에 있습니다.

## 프로젝트 구조

```text
html/   브라우저에서 실행하는 독립 HTML 게임
exe/    Electron 앱과 패키지 설정
```

`exe/node_modules/`, `exe/dist/`, 그리고 생성된 실행 파일은 빌드 산출물이므로 Git에서 제외합니다.
