# 조달 놀이터 프로젝트

조달청의 역할과 공공조달 제도를 게임으로 알아볼 수 있는 웹 콘텐츠 모음입니다. 별도 설치 없이 HTML 게임을 브라우저에서 실행할 수 있으며, Electron 기반 Windows 앱도 제공합니다.

## 콘텐츠

`html/` 폴더의 HTML 파일을 브라우저에서 열어 실행하세요.

| 파일 | 콘텐츠 |
| --- | --- |
| `조달SOS.html` | 조달 상황별 선택 퀴즈 |
| `조달길잡이.html` | 조달 관련 내용을 익히는 퍼즐 게임 |
| `조달놀이터.html` | 여러 게임을 선택해 플레이하는 게임 모음 |
| `조달배달왕.html` | 배달 미션과 조달 퀴즈를 결합한 게임 |
| `조달히어로즈.html` | 3개 임무를 순차 해금하고, 클리어한 임무에서 얻은 장비 하나를 다음 임무 시작 장비로 가져갈 수 있는 턴제 로그라이크 게임 |

게임은 독립 HTML로 제공되며, `html/`의 파일을 브라우저에서 바로 열 수 있습니다. QR 공유 기능은 네트워크에서 QR 생성 코드를 불러오지만, 연결되지 않아도 주소를 확인·복사해 계속 이용할 수 있습니다.

## 개발 및 검증

게임 원본 HTML은 `html/`에 있습니다. Electron 시작 화면은 `html/조달놀이터.html`에서 생성하며, 동기화 스크립트가 진행 데이터 관리 코드를 각 HTML에 포함하고 `exe/index.html`을 갱신합니다.

```powershell
cd exe
npm ci
npm test
npm start
```

`npm test`는 다섯 HTML의 필수 메타데이터와 인라인 JavaScript 문법, Electron용 시작 화면의 동기화를 검사합니다. GitHub Actions는 이 검사를 실행하고 Windows 실행 파일을 빌드합니다.

## GitHub Pages 배포

`main` 브랜치에 변경을 올리면 `.github/workflows/pages.yml`이 `html/`을 GitHub Pages로 배포합니다. 저장소 설정에서 Pages 배포 원본을 **GitHub Actions**로 지정하세요. 검증·Windows 빌드는 `.github/workflows/validate.yml`에서 확인할 수 있습니다.

## 저장 데이터

게임의 기록과 설정은 사용하는 브라우저의 로컬 저장소에만 저장됩니다. 각 게임의 **저장 데이터** 메뉴에서 JSON 백업을 내보내거나 복원하고, 해당 게임의 기록만 초기화할 수 있습니다. 브라우저 저장소를 삭제하기 전 백업 파일을 보관하세요. 저장 키는 `pps.<game>.*.v1` 형식이며, 이전 버전의 키는 읽을 때 새 형식으로 이전합니다.

## 교육 자료 출처

게임의 제도 설명은 학습용 요약입니다. 실제 계약·신고·비축물자 공급에 적용하기 전에는 최신 공식 자료를 확인하세요. 확인 기준일은 **2026-12-10**입니다.

- [조달청](https://www.pps.go.kr/kor/index.do)
- [나라장터](https://www.g2b.go.kr/)
- [국가를 당사자로 하는 계약에 관한 법률](https://www.law.go.kr/법령/국가를당사자로하는계약에관한법률) — 법제처 본문에서 2026-06-11 시행 법률 제21418호 확인
- [조달사업에 관한 법률](https://www.law.go.kr/법령/조달사업에관한법률) — 법제처 본문에서 2026-09-11 시행 법률 제21420호 확인

## Electron 앱 실행

Windows에서 Node.js와 npm을 준비한 다음 프로젝트의 `exe/` 폴더에서 실행합니다. `npm start`는 실행 전에 Electron 시작 화면을 동기화합니다.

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

빌드 결과는 `exe/dist/JodalPlayground.exe`로 생성됩니다. Electron 앱의 시작 화면은 `html/조달놀이터.html`이 원본이며, 앱 창 설정은 `exe/main.js`에 있습니다.

## 프로젝트 구조

```text
html/   브라우저에서 실행하는 독립 HTML 게임
exe/    Electron 앱과 패키지 설정
scripts/ HTML 동기화, 공통 저장 데이터 관리, 프로젝트 검증
.github/workflows/ GitHub Actions 검증·빌드·Pages 배포
```

`exe/node_modules/`, `exe/dist/`, 그리고 생성된 실행 파일은 빌드 산출물이므로 Git에서 제외합니다.
