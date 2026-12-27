<div align="center">

# web-stylebook-mcp

**코딩 에이전트를 위한 디자인 판단. 지금 있는 UI를 고치고, 그 근거를 보여 줍니다.**

[![npm version](https://img.shields.io/npm/v/web-stylebook-mcp?logo=npm&color=cb3837)](https://www.npmjs.com/package/web-stylebook-mcp)
[![downloads](https://img.shields.io/npm/dm/web-stylebook-mcp?color=cb3837)](https://www.npmjs.com/package/web-stylebook-mcp)
[![license](https://img.shields.io/npm/l/web-stylebook-mcp?color=3b82f6)](./LICENSE)
[![node](https://img.shields.io/node/v/web-stylebook-mcp?logo=nodedotjs&color=339933)](https://nodejs.org)
[![MCP](https://img.shields.io/badge/MCP-server-6E56CF)](https://modelcontextprotocol.io)

[English](./README.md) · **한국어** · [日本語](./README.ja.md)

</div>

![왼쪽: 흔한 AI 생성 스타일의 대시보드. 서비스 중단 정보가 첫 화면 아래에 있습니다. 오른쪽: 스킬을 한 번 적용한 같은 페이지. 문제가 생긴 서비스와 열린 인시던트가 맨 위에 있습니다.](https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/demo/before-after.png)

<sub>왼쪽은 흔한 AI 생성 스타일로 작성한 예시 대시보드입니다. 오른쪽은 Claude Opus 5.5가
`web-stylebook-design` 스킬을 한 번 따라 고친 같은 페이지이며, 사람이 손대지 않았습니다. 데이터는
가상입니다. [만든 방법, 측정한 값, 보여 주지 않는 것 →](./docs/demo/README.ko.md)</sub>

- **디자인 지식이 들어 있습니다.** 스타일 48개와 스타일마다 느낌 6개, 조사된 디자인 원론 31개(출처
  45개), 인터페이스 원칙 37개, UX 원칙 29개, 실제 사이트 레퍼런스 520개가 있습니다. 규칙마다 언제
  적용하고 언제 적용하지 않는지, 결과를 어떻게 확인하는지가 적혀 있습니다.
- **에이전트가 끝까지 하게 만듭니다.** 에이전트는 화면을 캡처하고, 계획하고, 실제 소스를 고치고,
  다시 캡처해 비교합니다. 조건이 같은 전후 캡처, 유지된 링크와 테스트 훅, 동작과 접근성 확인이
  모두 있어야 `complete`입니다. 하나라도 빠지면 `needs-work`와 함께 빠진 항목을 알려 줍니다.
- **로컬에서만 동작합니다.** API 키, 모델 호출, 네트워크가 필요 없고 프로젝트 파일을 읽지
  않습니다. 같은 입력에는 항상 같은 결과가 나옵니다.

## 스타일과 느낌

![도자기 공방 한 곳의 홈페이지를 다섯 스타일로 만든 화면. 가마 불빛이 비친 금속 물레, 점토로 빚은 글자와 그릇, 조용한 종이, 스위스 포스터, 어두운 흙.](https://raw.githubusercontent.com/seungdori/web-stylebook-mcp/master/docs/demo/styles.jpg)

<sub>도자기 공방 하나를 Claude Opus 5.5가 두 문장짜리 요청으로 스타일마다 한 번씩 만들었습니다. 요청에는 스타일만
적고 느낌은 적지 않았습니다. 전화번호와 번지는 0으로 바꿨습니다. 데이터는 가상입니다.</sub>

스타일은 그대로 베끼는 페이지가 아니라 겉모습입니다. 색, 글자, 재질, 모양, 간격, 움직임, 그림을
정합니다. 배치는 만들려는 제품에 맞춰 정합니다. 스타일 48개에는 느낌이 6개씩 있습니다. 예를 들어
`midnight-noir`는 독서실, 호텔 바, 겨울 새벽, 암실, 향수 진열장, 밤의 항구가 될 수 있습니다.

요청에 스타일과 느낌을 함께 적거나 스타일만 적으세요.

> web-stylebook의 `fusion-noir-metal` 스타일로 도자기 공방 홈페이지를 만들어 줘. 느낌은 대장간(forge)으로
> 해 줘.

둘 다 적지 않으면 `start_ui_design`이 제품에 맞는 방향 3개를 제안하고, 에이전트가 그중에서 고릅니다.
스타일마다 예시 페이지 하나를 [webstylebook.com](https://webstylebook.com)에서 볼 수 있습니다.

## 설치

Node 20 이상이 필요합니다.

### Cursor

버튼을 누르세요.

[![Cursor에 web-stylebook 추가](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/install-mcp?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==)

버튼은 Cursor 설치 딥링크를 엽니다. Cursor가 열리지 않으면 아래 딥링크를 브라우저 주소창에 붙여
넣으세요.

```text
cursor://anysphere.cursor-deeplink/mcp/install?name=web-stylebook&config=eyJjb21tYW5kIjoibnB4IiwiYXJncyI6WyIteSIsIndlYi1zdHlsZWJvb2stbWNwQGxhdGVzdCJdfQ==
```

또는 프로젝트의 `.cursor/mcp.json`에 서버를 추가하세요. 모든 프로젝트에서 쓰려면
`~/.cursor/mcp.json`에 추가합니다.

```json
{
  "mcpServers": {
    "web-stylebook": {
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

### Claude Code

플러그인으로 스킬과 MCP 서버를 함께 설치할 수 있습니다(Claude Code 2.1.275 이상).

```text
/plugin install web-stylebook --marketplace seungdori/web-stylebook-mcp
```

MCP 서버만 쓰려면 다음 명령을 실행하세요.

```bash
claude mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

이 명령은 현재 프로젝트에서 나에게만 서버를 켭니다. 모든 프로젝트에서 쓰려면 `add` 뒤에
`--scope user`를 붙이세요. 팀과 함께 쓰려면 `--scope project`를 붙이세요. Claude Code가 프로젝트
루트의 `.mcp.json`에 서버를 씁니다. 이 파일을 직접 써도 됩니다.

```json
{
  "mcpServers": {
    "web-stylebook": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

Claude Code는 `.mcp.json`의 서버를 쓰기 전에 사람마다 한 번 승인을 받습니다. `claude mcp list`로
서버가 연결되는지 확인할 수 있습니다.

### Codex

```bash
codex mcp add web-stylebook -- npx -y web-stylebook-mcp@latest
```

이 명령은 `~/.codex/config.toml`에 서버를 추가합니다. 그 파일에 아래 줄을 직접 넣어도 됩니다.

```toml
[mcp_servers.web-stylebook]
command = "npx"
args = ["-y", "web-stylebook-mcp@latest"]
```

### VS Code

VS Code의 GitHub Copilot에서는 버튼을 누르세요.

[![VS Code에 web-stylebook 설치](https://img.shields.io/badge/VS_Code-Install_web--stylebook-0098FF?logo=visualstudiocode&logoColor=white)](https://vscode.dev/redirect?url=vscode%3Amcp%2Finstall%3F%257B%2522name%2522%253A%2522web-stylebook%2522%252C%2522command%2522%253A%2522npx%2522%252C%2522args%2522%253A%255B%2522-y%2522%252C%2522web-stylebook-mcp%2540latest%2522%255D%257D)

VS Code가 서버 화면을 엽니다. 설치하기 전에 그 화면에서 실행 명령을 확인하세요.

또는 작업 공간 루트의 `.mcp.json`에 서버를 추가하세요. Claude Code가 읽는 파일과 같습니다. 모든
작업 공간에서 쓰려면 `~/.copilot/mcp-config.json`에 추가합니다.

```json
{
  "mcpServers": {
    "web-stylebook": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "web-stylebook-mcp@latest"]
    }
  }
}
```

신뢰한 작업 공간에서는 VS Code가 `.mcp.json`의 서버를 추가 확인 없이 시작합니다. 명령 팔레트의
**MCP: List Servers**에서 서버를 확인할 수 있습니다. 예전 안내에 나오는 `.vscode/mcp.json`(`servers`
키)은 VS Code가 폐기 예정으로 표시한 형식입니다.

### 스킬과 다른 클라이언트

스킬을 지원하는 에이전트(Claude Code, Codex, Cursor 등)는 스킬을 설치할 수 있습니다.
`npx skills`는 Node 22.20 이상이 필요합니다.

```bash
npx skills add seungdori/web-stylebook-mcp
```

Windsurf, Claude Desktop 설정은 [레퍼런스](./docs/reference.ko.md#설치)에 있습니다.

## 사용

이미 있는 화면의 개선을 요청하세요.

> 대시보드에서 당직자가 고장 난 곳을 먼저 볼 수 있게 고쳐 줘.

에이전트는 화면을 캡처하고 `get_design_improvement_plan`을 호출합니다. 무엇을 바꾸기 전에 먼저
탐색합니다. `audit_rendered_ux`로 페이지를 잽니다. 작은 클릭 대상, 선택지가 너무 많은 결정, 서로
경쟁하는 버튼, 이름 없는 필드, 고치는 방법을 말하지 않는 오류를 찾습니다. 좁은 화면, 키보드, 오류 상태
같은 8개 영역에서 주된 과업을 직접 해 보고, 찾은 문제의 UX 법칙을 `get_ux_principle_plan`으로
확인합니다. 그다음 과업을 가장 크게 막는 문제부터 고치고, `compare_page_revisions`로 기존 요소가
유지됐는지 확인한 뒤 `validate_design_improvement_result`로 마무리합니다. 전후 스크린샷, 발견 항목과
관련 법칙·처리 결과, 바꾼 점과 이유, 실행한 확인, 확인하지 못한 부분을 받게 됩니다.

새 페이지라면 제품을 설명하세요. 예를 들어 *"결제 API의 랜딩 페이지"*처럼요. 에이전트는
`start_ui_design`으로 방향, 스타일의 모습과 느낌, 글꼴, 사진 계획, 문구 지침을 받고, 테마가 필요하면
`compose_design_tokens`를 호출합니다. 페이지를 만든 뒤에는 휴대폰과 데스크톱 너비에서 화면을 보고,
이상한 곳을 고치고, `audit_copy`를 한 번 실행합니다.

리뷰만 요청하면 에이전트는 아무것도 고치지 않고 점검 결과만 보고합니다.

## MCP 없이 쓰기

스킬은 MCP 서버 없이도 동작합니다. 같은 툴을 셸에서 실행하고, 결과도 같습니다.

```bash
npx -y web-stylebook-mcp tools
```

```bash
npx -y web-stylebook-mcp call get_design_improvement_plan --input plan-args.json
```

## 툴

| 용도 | 툴 |
|---|---|
| 기존 UI 개선 | `get_design_improvement_plan`, `audit_rendered_ux`, `compare_page_revisions`, `validate_design_improvement_result` |
| 리뷰 | `get_design_audit_plan`, `audit_page_structure`, `audit_copy`, `audit_rendered_craft`, `audit_rendered_checks`, `validate_design_audit_result` |
| 방향 고르기 | `start_ui_design`, `recommend_design_direction`, `compare_design_directions`, `search_design_references`, `get_design_reference` |
| 원칙과 상태 | `get_design_principle_plan`, `get_ux_principle_plan`, `get_ui_state_plan` |
| 구현 | `compose_design_tokens` (DESIGN.md도 가능), `build_style_specimen` |

툴별 예시, 결과 계약, 리소스, 프롬프트, CLI는 [레퍼런스](./docs/reference.ko.md)에 있습니다.

## 더 보기

- [레퍼런스](./docs/reference.ko.md): 툴 예시, 계약, CLI, 호환성
- [데모](./docs/demo/README.ko.md): 위 전후 비교와 모든 증거 파일(증거 파일은 영문)
- [MCP 사용·미사용 비교](./showcase/README.ko.md): 브리프 10개의 비교 화면과 실험 기록
- [변경 기록](./CHANGELOG.md) · [보안](./SECURITY.md) · [릴리스](./RELEASING.md)

## 라이선스

[MIT](./LICENSE). 코드와 함께 들어 있는 카탈로그 스냅샷에 적용됩니다. webstylebook.com 웹사이트
자체는 CC BY-NC이며, 저작자 표시 관련 내용은 [레퍼런스](./docs/reference.ko.md#라이선스)에 있습니다.
