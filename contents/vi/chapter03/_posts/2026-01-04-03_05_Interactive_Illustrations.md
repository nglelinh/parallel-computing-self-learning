---
layout: post
title: "Thư viện Minh hoạ"
chapter: '03'
order: 5
lang: vi
categories:
- chapter03
lesson_type: optional
excerpt: "Bộ minh họa trực quan Chương 03: xen kẽ bank, SMP/NUMA, MESI – False Sharing và Barrier."
---

Trang này tổng hợp các sơ đồ trực quan và mô phỏng tương tác giúp bạn nhìn rõ cơ chế phần cứng và ý tưởng lời giải của Chương 03.

## Bộ sơ đồ tư duy Chương 03

![Sơ đồ 03_01_bank_interleaving]({{ site.baseurl }}/public/images/diagrams/svg/03_01_bank_interleaving.svg)

![Sơ đồ 03_02_smp_vs_numa]({{ site.baseurl }}/public/images/diagrams/svg/03_02_smp_vs_numa.svg)

![Sơ đồ 03_03_mesi_false_sharing]({{ site.baseurl }}/public/images/diagrams/svg/03_03_mesi_false_sharing.svg)

![Sơ đồ 03_04_barrier_sync]({{ site.baseurl }}/public/images/diagrams/svg/03_04_barrier_sync.svg)

{% include interactive-frame.html path="interactives/chapter03/false_sharing.html" title="Mô phỏng tương tác: False Sharing & giao thức MESI" height="430px" %}
