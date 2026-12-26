# Codex Session Manager

Codex의 기존 대화를 VS Code Editor Area에서 관리하기 위한 개인용 보조 확장 실험. 현재 로컬 세션 선택 및 재열기 기능을 실험 중이다.

## 조사 결과 (2026-12-26)

- PoC는 UUID를 입력받아 `vscode.openWith`와 `chatgpt.conversationEditor`를 호출하며, 기본 에디터 호출과 진단 명령도 제공한다. 세션 목록을 위해 로컬 세션 메타데이터와 제목 인덱스를 읽으며 파일을 수정하지 않는다.
- PoC의 UUID 파서 단위 테스트는 통과했다. 탭 일치 확인은 대화 내용이 로드되었다는 증거가 아니다.
- 설치된 WSL 및 Windows Codex 확장 버전은 `26.1218.51550`이다. 두 확장의 매니페스트에 `chatgpt.conversationEditor`가 등록되어 있다.
- WSL 확장의 번들 코드는 `openai-codex://route/local/<sessionId>` 형식으로 URI를 만들며 `route` authority를 요구한다. 초기 PoC의 authority 없는 URI는 이 검사에 실패하며, 현재 PoC는 `route`를 사용한다.
- 확장의 Custom Editor 구현은 URI에서 대화 ID와 초기 경로를 얻는다. Codex 자신도 `vscode.openWith`를 호출하고 복원된 탭을 다시 resolve하는 코드가 있다. 현재 환경에서 세션 목록과 기존 대화 재열기를 확인했다.
- 매니페스트 명령으로 `chatgpt.openSidebar`, `chatgpt.openCommandMenu`, `chatgpt.newCodexPanel`, `chatgpt.newChat`, `chatgpt.addToThread`, `chatgpt.addFileToThread` 등이 보인다. 세션 ID로 여는 공개 명령은 매니페스트에서 확인되지 않았다. 런타임 등록 명령 전체를 확인한 것은 아니다.
- 위 URI와 에디터 ID는 Codex 내부 구현에 의존하며 버전 변경에 취약하다.

## 다음 검증

1. 닫힌 탭 재열기와 VS Code 재시작 후 복원을 별도 실험으로 검증한다. `preview: false`는 미리보기 탭을 방지하는 옵션이지 고정 탭 기능이 아니다.
2. 프로젝트별 목록, 고정 및 복원 기능의 저장 방식과 범위를 설계한다.

Codex 확장과 기존 세션 파일은 직접 수정하지 않는다. 세션 식별자와 대화 내용을 외부에 공유하지 않는다.
