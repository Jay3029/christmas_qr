# 크리스마스 QR 이벤트

1. 원본 이미지 14장을 raw/ 에 넣고 `python process_images.py raw images` 실행
   → images/image01.webp ~ image14.webp 생성 (원형 바깥 투명 + 가장자리 페이드)
   원이 중심에서 벗어나면 `--cx 0.5 --cy 0.5`, 크기는 `--radius`, 페이드 폭은 `--feather` 로 조정
2. 첫 화면 이미지는 images/cover.webp (config.js 의 cover)
3. 로컬 테스트: `python -m http.server` 후 http://localhost:8000/?id=01
4. 배포: Cloudflare Pages에 폴더 업로드 (빌드 설정 없음, raw/ 는 제외해도 됨)
5. QR 생성: 배포 주소 + `/?id=01` ~ `/?id=14`
