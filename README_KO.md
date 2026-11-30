# 크리스마스 QR 이벤트

1. images/ 폴더에 image01.png ~ image14.png 넣기 (파일명은 config.js에서 변경 가능)
2. 로컬 테스트: 폴더에서 `python -m http.server` 실행 후 http://localhost:8000/?id=01
3. 배포: Cloudflare Pages에 폴더 통째로 업로드 (빌드 설정 없음)
4. QR 생성: 배포 주소 + `/?id=01` ~ `/?id=14` 각각을 QR로 만들기

※ images/ 의 PNG는 원형 조명 안쪽만 잘라 가장자리를 페이드아웃한 투명 PNG입니다.
