# Tính toán song song tự học / Parallel Computing Self-Learning

Khung Jekyll song ngữ (Việt/Anh) cho khoá Tính toán song song tự học.

Trang: https://parallel-computing-self-learning.pages.dev

Kế hoạch 15 chương (Chương 00–14), 57 bài chính và 45 trang cuối chương, tổng 102 trang mỗi ngôn ngữ: xem PLAN.md.

## Chạy thử

    bundle install
    bundle exec jekyll build -d /tmp/parallel-computing-self-learning-site
    bundle exec jekyll serve --port 4002
    python3 tools/check_latex.py --root . --quiet

## Triển khai

Mỗi lần push lên main, workflow .github/workflows/cloudflare-pages.yml build, kiểm tra LaTeX rồi deploy lên Cloudflare Pages khi có secret CLOUDFLARE_API_TOKEN và CLOUDFLARE_ACCOUNT_ID.

## Trạng thái nội bộ

Đợt 1: khung repo, trang chủ, trang chương 00–14 (VI/EN), tài liệu tham khảo. Bài học viết ở các đợt sau.
