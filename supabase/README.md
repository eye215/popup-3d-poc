# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## 라네즈 DB 운영 방침

`laneige-popup`은 로컬 개발 및 외부 공동 테스트용 Supabase 프로젝트다.
Cloudflare Pages의 production 브랜치 명칭은 DB의 운영 여부와 무관하다.
개발·프리뷰는 동일한 소원과 게임 기록을 공유한다. 개발용 또는 임시 DB를 추가로 만들거나
기존 데이터를 초기화하지 않는다. 실제 운영 DB는 서비스 오픈 준비 단계에 별도로 만들고
버전 관리된 마이그레이션과 RLS를 적용한 뒤 운영 환경변수만 분리한다.

2026-12-29 기존 DB에서 wish_board, wish_interactions, lip_stack 세 이력 및
공개 테이블 네 개의 RLS와 익명 인증 활성화를 확인했다. 이미 적용한 SQL을 재실행하지 않는다.
