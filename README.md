# Codex Session Manager

VS Code에서 기존 Codex 대화를 찾아 Editor Area에 다시 여는 개인용 보조 확장입니다. 닫은 대화를 다시 열기 위해 세션 ID를 직접 찾을 필요 없이, 로컬 세션 목록에서 대화를 선택할 수 있습니다.

> **주의:** 이 확장은 Codex의 비공개 내부 구현에 의존합니다. Codex가 업데이트되면 예고 없이 동작이 중단되거나 대화를 열지 못할 수 있습니다.

## 주요 기능

- 로컬 Codex 세션을 최근 파일 수정 순서로 표시
- 세션 제목, 작업 경로 또는 UUID로 검색해 대화 열기
- 세션 UUID 또는 Codex URI를 입력해 대화 열기
- Codex 확장과 열린 에디터의 연동 상태 확인

제목 인덱스에 이름이 없는 세션은 `Untitled session`으로 표시됩니다. 목록에는 확장이 실행되는 환경의 로컬 세션이 표시됩니다.

## 요구 사항

- VS Code 1.90 이상
- 같은 VS Code 창에서 사용 가능한 Codex 확장
- 로컬 Codex 세션이 저장된 환경. 현재 WSL 환경에서 사용을 확인했습니다.

## 설치

VS Code의 명령 팔레트에서 **Extensions: Install from VSIX...**를 실행하고 이 확장의 VSIX 파일을 선택합니다. WSL에서 사용할 경우 WSL에 설치합니다.

VSIX는 Git 저장소에 포함되어 있지 않습니다. 개발 중인 경우 아래 방법으로 확장 개발 호스트에서 실행할 수 있습니다.

## 사용 방법

1. 명령 팔레트(`Ctrl+Shift+P`)에서 **Codex Session PoC: Choose Existing Session**을 실행합니다.
2. 목록에서 제목, 작업 경로 또는 UUID로 원하는 대화를 찾습니다.
3. 대화를 선택하면 Editor Area에서 엽니다.

UUID를 알고 있다면 **Codex Session PoC: Open Existing Session** 명령으로 직접 열 수도 있습니다.

## 개발과 테스트

저장소를 VS Code에서 열고 **Run Codex Session PoC** 실행 설정을 선택한 뒤 `F5`를 누르면 확장 개발 호스트가 열립니다.

프로젝트 루트에서 다음 명령으로 테스트할 수 있습니다.

```sh
node poc/test.js
node poc/session-list-test.js
node poc/integration-test.js
```

## 동작 방식과 제한

세션 목록을 만들 때 `CODEX_HOME`이 설정되어 있으면 해당 경로를, 없으면 확장 호스트의 `~/.codex`를 사용합니다. 세션 파일의 메타데이터와 로컬 제목 인덱스를 읽으며, 기존 Codex 확장이나 세션 파일을 직접 수정하지 않습니다.

대화를 여는 데 Codex의 내부 URI와 Custom Editor를 사용합니다. 공식적으로 보장된 연동 방식이 아니므로 Codex 업데이트에 따라 동작이 달라질 수 있습니다. 프로젝트별 필터, 탭 고정 및 재시작 후 복원 기능은 아직 구현하지 않았습니다.
