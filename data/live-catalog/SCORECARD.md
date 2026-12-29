# Structured matrix products and octonion multiplication

[Live catalog](https://hipotures.github.io/machina-visualis/bilinear/live-catalog.html) · [JSON](rank-catalog.json) · [Archive provenance](archive.json)

Updated 2026-12-29T17:58:18Z. The catalog covers 767 verified characteristic-zero schemes in 114 format and size pairs. Each scheme length gives an upper bound.

## Ranks by domain

| Product | Domain | Kind | Rank | Evidence | Review |
| --- | --- | --- | ---: | --- | --- |
| sg3 | F2 | ordinary | R = 18 | [Proof](../rank-bounds/sg3-proof.txt) · [Scheme](../rank-bounds/sg3_r18_trace_zt.scheme.txt) | Internal review |
| sg3 | Z | ordinary | R = 18 | [Proof](../rank-bounds/sg3-proof.txt) · [Scheme](../rank-bounds/sg3_r18_trace_zt.scheme.txt) | Internal review |
| wg3 | F2 | ordinary | R = 18 | [Proof](../rank-bounds/sg3-proof.txt) · [Scheme](../rank-bounds/wg3_r18_trace_zt.scheme.txt) | Internal review |
| wg3 | Z | ordinary | R = 18 | [Proof](../rank-bounds/sg3-proof.txt) · [Scheme](../rank-bounds/wg3_r18_trace_zt.scheme.txt) | Internal review |
| kt4 | F2 | ordinary | R = 15 | [Proof](../rank-bounds/kt4-proof.txt) · [Scheme](../rank-bounds/kt4_r15_flip_z.scheme.txt) | Internal review |
| kt4 | Z | ordinary | R = 15 | [Proof](../rank-bounds/kt4-proof.txt) · [Scheme](../rank-bounds/kt4_r15_flip_z.scheme.txt) | Internal review |
| ss5 | Q | ordinary | 38 ≤ R ≤ 55 | [Proof](../rank-bounds/ss5-bounds.txt) | Internal review |
| ss5 | Z[1/2] | ordinary | 38 ≤ R ≤ 56 | [Proof](../rank-bounds/ss5-bounds.txt) · [Scheme](schemes/ss5_r56_atsc55d33bff53686f739224fc8_q.scheme.txt) | Internal review |
| ss5 | F3 | ordinary | 38 ≤ R ≤ 56 | [Proof](../rank-bounds/ss5-bounds.txt) · [Scheme](schemes/ss5_r56_atsc55d33bff53686f739224fc8_q.scheme.txt) | Internal review |
| ss5 | Z | ordinary | 38 ≤ R ≤ 63 | [Proof](../rank-bounds/ss5-bounds.txt) · [Scheme](schemes/ss5_r63_ats97a5158c5f9f8ba00a83fbaf_zt.scheme.txt) | Internal review |
| ss5 | F2 | ordinary | 38 ≤ R ≤ 63 | [Proof](../rank-bounds/ss5-bounds.txt) · [Scheme](schemes/ss5_r63_ats97a5158c5f9f8ba00a83fbaf_zt.scheme.txt) | Internal review |

## Best lengths

The first line gives the best verified length and its coefficient ring. Z_T uses only −1, 0 and 1. A second length gives the best ternary formula when it differs.

| Product | Factors | n = 3 | n = 4 | n = 5 | n = 6 | n = 7 | n = 8 | n = 9 | n = 10 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [uu](#uu) | U₁ · U₂ | — | — | — | [49](schemes/uu6_r49_zt.scheme.txt) Z_T | [74](schemes/uu7_r74_zt.scheme.txt) Z_T | [103](schemes/uu8_r103_z.scheme.txt) Z<br>[104](schemes/uu8_r104_zt.scheme.txt) Z_T | [141](schemes/uu9_r141_q.scheme.txt) Z[1/3]<br>[148](schemes/uu9_r148_zt.scheme.txt) Z_T | [188](schemes/uu10_r188_q.scheme.txt) Q<br>[190](schemes/uu10_r190_zt.scheme.txt) Z_T |
| [ut](#ut) | U · Uᵀ | — | — | — | [49](schemes/ut6_r49_isotwin_zt.scheme.txt) Z_T | [74](schemes/ut7_r74_isotwin_zt.scheme.txt) Z_T | [103](schemes/ut8_r103_z.scheme.txt) Z<br>[104](schemes/ut8_r104_zt.scheme.txt) Z_T | [141](schemes/ut9_r141_q.scheme.txt) Z[1/3]<br>[148](schemes/ut9_r148_zt.scheme.txt) Z_T | [188](schemes/ut10_r188_q.scheme.txt) Q<br>[190](schemes/ut10_r190_zt.scheme.txt) Z_T |
| [st](#st) | S · Sᵀ | — | — | [35](schemes/st5_r35_q.scheme.txt) Z[1/2]<br>[39](schemes/st5_r39_zt.scheme.txt) Z_T | [56](schemes/st6_r56_q.scheme.txt) Z[1/2]<br>[63](schemes/st6_r63_zt.scheme.txt) Z_T | [84](schemes/st7_r84_q.scheme.txt) Z[1/2]<br>[96](schemes/st7_r96_zt.scheme.txt) Z_T | [120](schemes/st8_r120_q.scheme.txt) Z[1/2]<br>[147](schemes/st8_r147_zt.scheme.txt) Z_T | [165](schemes/st9_r165_q.scheme.txt) Z[1/2]<br>[195](schemes/st9_r195_zt.scheme.txt) Z_T | [220](schemes/st10_r220_q.scheme.txt) Z[1/2]<br>[263](schemes/st10_r263_zt.scheme.txt) Z_T |
| [kt](#kt) | K · Kᵀ | — | [15](../rank-bounds/kt4_r15_flip_z.scheme.txt) Z | — | [51](schemes/kt6_r51_z.scheme.txt) Z<br>[52](schemes/kt6_r52_ats21bc6440b9332eff4d24aa6f_zt.scheme.txt) Z_T | [81](schemes/kt7_r81_z.scheme.txt) Z<br>[88](schemes/kt7_r88_zt.scheme.txt) Z_T | [126](schemes/kt8_r126_q.scheme.txt) Z[1/3]<br>[128](schemes/kt8_r128_zt.scheme.txt) Z_T | [180](schemes/kt9_r180_zt.scheme.txt) Z_T | [243](schemes/kt10_r243_zt.scheme.txt) Z_T |
| [wt](#wt) | W · Wᵀ | — | — | [40](schemes/wt5_r40_q.scheme.txt) Z[1/2]<br>[41](schemes/wt5_r41_zt.scheme.txt) Z_T | [66](schemes/wt6_r66_q.scheme.txt) Z[1/2]<br>[69](schemes/wt6_r69_ats7044e2218880b3316449471e_zt.scheme.txt) Z_T | [99](schemes/wt7_r99_q.scheme.txt) Z[1/2]<br>[105](schemes/wt7_r105_zt.scheme.txt) Z_T | [141](schemes/wt8_r141_q.scheme.txt) Z[1/2]<br>[148](schemes/wt8_r148_zt.scheme.txt) Z_T | [193](schemes/wt9_r193_q.scheme.txt) Z[1/2]<br>[201](schemes/wt9_r201_zt.scheme.txt) Z_T | [256](schemes/wt10_r256_q.scheme.txt) Z[1/2]<br>[265](schemes/wt10_r265_zt.scheme.txt) Z_T |
| [ul](#ul) | U · L | — | — | [47](schemes/ul5_r47_zt.scheme.txt) Z_T | [76](schemes/ul6_r76_zt.scheme.txt) Z_T | [118](schemes/ul7_r118_z.scheme.txt) Z<br>[123](schemes/ul7_r123_zt.scheme.txt) Z_T | [170](schemes/ul8_r170_zt.scheme.txt) Z_T | [236](schemes/ul9_r236_zt.scheme.txt) Z_T | [310](schemes/ul10_r310_zt.scheme.txt) Z_T |
| [us](#us) | U · S | — | — | — | [86](schemes/us6_r86_zt.scheme.txt) Z_T | [133](schemes/us7_r133_zt.scheme.txt) Z_T | [196](schemes/us8_r196_zt.scheme.txt) Z_T | [271](schemes/us9_r271_zt.scheme.txt) Z_T | [365](schemes/us10_r365_zt.scheme.txt) Z_T |
| [uw](#uw) | U · W | — | — | [52](schemes/uw5_r52_zt.scheme.txt) Z_T | [86](schemes/uw6_r86_zt.scheme.txt) Z_T | [133](schemes/uw7_r133_zt.scheme.txt) Z_T | [196](schemes/uw8_r196_zt.scheme.txt) Z_T | [271](schemes/uw9_r271_zt.scheme.txt) Z_T | [365](schemes/uw10_r365_zt.scheme.txt) Z_T |
| [uk](#uk) | U · K | — | — | — | [79](schemes/uk6_r79_zt.scheme.txt) Z_T | [126](schemes/uk7_r126_zt.scheme.txt) Z_T | [185](schemes/uk8_r185_d3_q.scheme.txt) Z[1/3]<br>[188](schemes/uk8_r188_zt.scheme.txt) Z_T | [262](schemes/uk9_r262_zt.scheme.txt) Z_T | [355](schemes/uk10_r355_zt.scheme.txt) Z_T |
| [sl](#sl) | S · L | — | — | [52](schemes/sl5_r52_zt.scheme.txt) Z_T | — | — | — | — | — |
| [ug](#ug) | U · G | — | [34](schemes/ug4_r34_rec12_zt.scheme.txt) Z_T | [63](schemes/ug5_r63_zt.scheme.txt) Z_T | [102](schemes/ug6_r102_q.scheme.txt) Z[1/3]<br>[103](schemes/ug6_r103_zt.scheme.txt) Z_T | [159](schemes/ug7_r159_zt.scheme.txt) Z_T | [222](schemes/ug8_r222_zt.scheme.txt) Z_T | [325](schemes/ug9_r325_zt.scheme.txt) Z_T | [424](schemes/ug10_r424_zt.scheme.txt) Z_T |
| [gt](#gt) | G · Gᵀ | — | [34](schemes/gt4_r34_isotwin_zt.scheme.txt) Z_T | [63](schemes/gt5_r63_zt.scheme.txt) Z_T | [102](schemes/gt6_r102_q.scheme.txt) Z[1/3]<br>[103](schemes/gt6_r103_zt.scheme.txt) Z_T | [159](schemes/gt7_r159_zt.scheme.txt) Z_T | [222](schemes/gt8_r222_zt.scheme.txt) Z_T | [325](schemes/gt9_r325_zt.scheme.txt) Z_T | [424](schemes/gt10_r424_zt.scheme.txt) Z_T |
| [sg](#sg) | S · G | [18](../rank-bounds/sg3_r18_trace_zt.scheme.txt) Z_T | — | [75](schemes/sg5_r75_zt.scheme.txt) Z_T | [126](schemes/sg6_r126_zt.scheme.txt) Z_T | [196](schemes/sg7_r196_zt.scheme.txt) Z_T | [288](schemes/sg8_r288_zt.scheme.txt) Z_T | [405](schemes/sg9_r405_9b1ebd03c817_zt.scheme.txt) Z_T | [550](schemes/sg10_r550_zt.scheme.txt) Z_T |
| [wg](#wg) | W · G | [18](../rank-bounds/wg3_r18_trace_zt.scheme.txt) Z_T | — | — | [126](schemes/wg6_r126_zt.scheme.txt) Z_T | [196](schemes/wg7_r196_zt.scheme.txt) Z_T | [288](schemes/wg8_r288_zt.scheme.txt) Z_T | [405](schemes/wg9_r405_7a9bd29af97c_zt.scheme.txt) Z_T | [550](schemes/wg10_r550_1bfa2ba45236_zt.scheme.txt) Z_T |
| [kg](#kg) | K · G | — | — | — | [120](schemes/kg6_r120_zt.scheme.txt) Z_T | [189](schemes/kg7_r189_zt.scheme.txt) Z_T | [280](schemes/kg8_r280_zt.scheme.txt) Z_T | [396](schemes/kg9_r396_zt.scheme.txt) Z_T | [540](schemes/kg10_r540_zt.scheme.txt) Z_T |
| [ss](#ss) | S₁ · S₂ | — | — | [56](schemes/ss5_r56_atsc55d33bff53686f739224fc8_q.scheme.txt) Z[1/2]<br>[63](schemes/ss5_r63_ats97a5158c5f9f8ba00a83fbaf_zt.scheme.txt) Z_T | [95](schemes/ss6_r95_q.scheme.txt) Q<br>[105](schemes/ss6_r105_zt.scheme.txt) Z_T | [149](schemes/ss7_r149_q.scheme.txt) Q<br>[160](schemes/ss7_r160_zt.scheme.txt) Z_T | [220](schemes/ss8_r220_q.scheme.txt) Z[1/3]<br>[231](schemes/ss8_r231_zt.scheme.txt) Z_T | [319](schemes/ss9_r319_zt.scheme.txt) Z_T | [428](schemes/ss10_r428_zt.scheme.txt) Z_T |
| [sw](#sw) | S · W | — | [31](schemes/sw4_r31_q.scheme.txt) Z[1/2]<br>[33](schemes/sw4_r33_zt.scheme.txt) Z_T | [60](schemes/sw5_r60_q.scheme.txt) Z[1/2]<br>[66](schemes/sw5_r66_ats064640bed8b46d5dce7812d3_zt.scheme.txt) Z_T | [103](schemes/sw6_r103_q.scheme.txt) Z[1/2]<br>[105](schemes/sw6_r105_zt.scheme.txt) Z_T | [159](schemes/sw7_r159_q.scheme.txt) Z[1/2]<br>[161](schemes/sw7_r161_zt.scheme.txt) Z_T | [230](schemes/sw8_r230_q.scheme.txt) Z[1/2]<br>[232](schemes/sw8_r232_zt.scheme.txt) Z_T | [319](schemes/sw9_r319_q.scheme.txt) Z[1/2]<br>[321](schemes/sw9_r321_zt.scheme.txt) Z_T | [428](schemes/sw10_r428_q.scheme.txt) Z[1/2]<br>[430](schemes/sw10_r430_zt.scheme.txt) Z_T |
| [ww](#ww) | W₁ · W₂ | — | — | [60](schemes/ww5_r60_q.scheme.txt) Z[1/2]<br>[64](schemes/ww5_r64_ats3228b18dcbdda27792df7ea2_zt.scheme.txt) Z_T | [104](schemes/ww6_r104_q.scheme.txt) Z[1/2]<br>[105](schemes/ww6_r105_zt.scheme.txt) Z_T | [159](schemes/ww7_r159_q.scheme.txt) Z[1/2]<br>[161](schemes/ww7_r161_zt.scheme.txt) Z_T | [231](schemes/ww8_r231_q.scheme.txt) Z[1/2]<br>[232](schemes/ww8_r232_zt.scheme.txt) Z_T | [320](schemes/ww9_r320_q.scheme.txt) Z[1/2]<br>[321](schemes/ww9_r321_zt.scheme.txt) Z_T | [428](schemes/ww10_r428_zt.scheme.txt) Z_T |
| [sk](#sk) | S · K | — | — | — | [85](schemes/sk6_r85_z.scheme.txt) Z<br>[91](schemes/sk6_r91_zt.scheme.txt) Z_T | [133](schemes/sk7_r133_z.scheme.txt) Z<br>[147](schemes/sk7_r147_zt.scheme.txt) Z_T | [196](schemes/sk8_r196_z.scheme.txt) Z<br>[216](schemes/sk8_r216_zt.scheme.txt) Z_T | [276](schemes/sk9_r276_z.scheme.txt) Z<br>[306](schemes/sk9_r306_ats8f73649e6587b17159db2842_zt.scheme.txt) Z_T | [375](schemes/sk10_r375_z.scheme.txt) Z<br>[416](schemes/sk10_r416_ats4849305a6f7cc60be489b303_zt.scheme.txt) Z_T |
| [kk](#kk) | K₁ · K₂ | — | — | [45](schemes/kk5_r45_zt.scheme.txt) Z_T | [82](schemes/kk6_r82_zt.scheme.txt) Z_T | [135](schemes/kk7_r135_zt.scheme.txt) Z_T | [216](schemes/kk8_r216_zt.scheme.txt) Z_T | [303](schemes/kk9_r303_zt.scheme.txt) Z_T | [409](schemes/kk10_r409_zt.scheme.txt) Z_T |
| [kw](#kw) | K · W | — | — | [53](schemes/kw5_r53_z.scheme.txt) Z<br>[55](schemes/kw5_r55_ats93b43e57143ce7a81d13f722_zt.scheme.txt) Z_T | — | — | — | — | — |

## Octonions

| Length | Ring | Nonzeros | Source |
| ---: | --- | ---: | --- |
| [24](octonion/octonion_r24_d8_Z1_6_D24.txt) | Z[1/6] (D=24) | 338 | [Explicit Exact Rational (`Z[1/6]`, Lean 4 Verified)](https://github.com/hipotures/rad/blob/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph/runs/20261216-octonion-r24-m89-deep-campaign/report.md) |
| [24](octonion/oct_r24_s3_krawczyk.cert.txt) | R (certified) | — | [Certified Real Upper Bound (Banach/Krawczyk `checked_i128`)](https://github.com/hipotures/rad/blob/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph/runs/20261202T0830Z-octonion-r24-real-cert/report.md) |
| [25](octonion/octonion_r25_z12_nnz291.txt) | Z[1/2] | 291 | [Explicit Exact Rational (Sparsest `Z[1/2]`)](https://github.com/hipotures/rad/blob/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph/runs/20261202T1230Z-octonion-r24-pool-subscheme-and-zorn-r21/report.md) |
| [25](octonion/octonion_r25_z12.txt) | Z[1/2] | 295 | [Explicit Exact Rational (First `Z[1/2]` Rank 25)](https://github.com/hipotures/rad/blob/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph/runs/20261129T0855Z-octonion-r25-z12/report.md) |
| [26](octonion/oct_r26_zt.scheme.txt) | Z_T | 261 | [Explicit Pure Ternary `Z_T`](https://github.com/hipotures/rad/blob/3457ae09eda2b441170cf40e8d65b0b365592fab/matrix-multiplication-flip-graph/runs/20261129T0810Z-octonion-zt-recon/report.md) |

## Scheme history

The progression includes improvements of the best ternary length. The [JSON](rank-catalog.json) records the date and source of each milestone.

### uu

Upper × Upper (isomorphic to `ut` over every ring)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 56 | [49](schemes/uu6_r49_zt.scheme.txt) Z_T | 425 | — | [50](schemes/uu6_r50_zt.scheme.txt) Z_T → [49](schemes/uu6_r49_zt.scheme.txt) Z_T |
| 7 | 84 | [74](schemes/uu7_r74_zt.scheme.txt) Z_T | 790 | — | [74](schemes/uu7_r74_zt.scheme.txt) Z_T |
| 8 | 120 | [103](schemes/uu8_r103_z.scheme.txt) Z | 1307 | — | [106](schemes/uu8_r106_z.scheme.txt) Z → [105](schemes/uu8_r105_q.scheme.txt) Z[1/3] → [105](schemes/uu8_r105_zt.scheme.txt) Z_T → [104](schemes/uu8_r104_zt.scheme.txt) Z_T → [103](schemes/uu8_r103_q.scheme.txt) Z[1/3] → [103](schemes/uu8_r103_z.scheme.txt) Z |
| 9 | 165 | [141](schemes/uu9_r141_q.scheme.txt) Z[1/3] | 2209 | — | [150](schemes/uu9_r150_q.scheme.txt) Z[1/2] → [149](schemes/uu9_r149_q.scheme.txt) Z[1/2] → [148](schemes/uu9_r148_zt.scheme.txt) Z_T → [144](schemes/uu9_r144_z.scheme.txt) Z → [143](schemes/uu9_r143_q.scheme.txt) Z[1/3] → [142](schemes/uu9_r142_q.scheme.txt) Q → [141](schemes/uu9_r141_q.scheme.txt) Z[1/3] |
| 10 | 220 | [188](schemes/uu10_r188_q.scheme.txt) Q | 3153 | — | [190](schemes/uu10_r190_z.scheme.txt) Z → [190](schemes/uu10_r190_zt.scheme.txt) Z_T → [189](schemes/uu10_r189_q.scheme.txt) Q → [188](schemes/uu10_r188_q.scheme.txt) Q |

### ut

Upper × Upperᵀ (packed symmetric output; isomorphic to `uu`)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 56 | [49](schemes/ut6_r49_isotwin_zt.scheme.txt) Z_T | 425 | — | [49](schemes/ut6_r49_zt.scheme.txt) Z_T → [49](schemes/ut6_r49_isotwin_zt.scheme.txt) Z_T |
| 7 | 84 | [74](schemes/ut7_r74_isotwin_zt.scheme.txt) Z_T | 790 | — | [74](schemes/ut7_r74_zt.scheme.txt) Z_T → [74](schemes/ut7_r74_isotwin_zt.scheme.txt) Z_T |
| 8 | 120 | [103](schemes/ut8_r103_z.scheme.txt) Z | 1307 | — | [106](schemes/ut8_r106_z.scheme.txt) Z → [105](schemes/ut8_r105_zt.scheme.txt) Z_T → [104](schemes/ut8_r104_zt.scheme.txt) Z_T → [103](schemes/ut8_r103_q.scheme.txt) Z[1/3] → [103](schemes/ut8_r103_z.scheme.txt) Z |
| 9 | 165 | [141](schemes/ut9_r141_q.scheme.txt) Z[1/3] | 2209 | — | [149](schemes/ut9_r149_zt.scheme.txt) Z_T → [148](schemes/ut9_r148_zt.scheme.txt) Z_T → [144](schemes/ut9_r144_z.scheme.txt) Z → [143](schemes/ut9_r143_q.scheme.txt) Z[1/3] → [142](schemes/ut9_r142_q.scheme.txt) Q → [141](schemes/ut9_r141_q.scheme.txt) Z[1/3] |
| 10 | 220 | [188](schemes/ut10_r188_q.scheme.txt) Q | 3153 | — | [190](schemes/ut10_r190_z.scheme.txt) Z → [190](schemes/ut10_r190_zt.scheme.txt) Z_T → [189](schemes/ut10_r189_q.scheme.txt) Q → [188](schemes/ut10_r188_q.scheme.txt) Q |

### st

Symmetric × Symmetricᵀ (packed; closed form `st-tower`: C(n+2,3))

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 75 | [35](schemes/st5_r35_q.scheme.txt) Z[1/2] | 285 | 35 | [35](schemes/st5_r35_q.scheme.txt) Z[1/2] → [40](schemes/st5_r40_atsc30df44f3f2e1b961077bae3_zt.scheme.txt) Z_T → [39](schemes/st5_r39_zt.scheme.txt) Z_T |
| 6 | 126 | [56](schemes/st6_r56_q.scheme.txt) Z[1/2] | 498 | — | [63](schemes/st6_r63_q.scheme.txt) Q → [57](schemes/st6_r57_q.scheme.txt) Q → [56](schemes/st6_r56_q.scheme.txt) Z[1/2] → [64](schemes/st6_r64_zt.scheme.txt) Z_T → [63](schemes/st6_r63_zt.scheme.txt) Z_T |
| 7 | 196 | [84](schemes/st7_r84_q.scheme.txt) Z[1/2] | 798 | — | [100](schemes/st7_r100_zt.scheme.txt) Z_T → [93](schemes/st7_r93_q.scheme.txt) Q → [99](schemes/st7_r99_zt.scheme.txt) Z_T → [96](schemes/st7_r96_zt.scheme.txt) Z_T → [84](schemes/st7_r84_q.scheme.txt) Z[1/2] |
| 8 | 288 | [120](schemes/st8_r120_q.scheme.txt) Z[1/2] | 1200 | — | [179](schemes/st8_r179_q.scheme.txt) Q → [174](schemes/st8_r174_q.scheme.txt) Q → [120](schemes/st8_r120_q.scheme.txt) Z[1/2] → [173](schemes/st8_r173_atsf4b2260a1a5bc0d218227f07_zt.scheme.txt) Z_T → [159](schemes/st8_r159_zt.scheme.txt) Z_T → [152](schemes/st8_r152_zt.scheme.txt) Z_T → [148](schemes/st8_r148_zt.scheme.txt) Z_T → [147](schemes/st8_r147_zt.scheme.txt) Z_T |
| 9 | 405 | [165](schemes/st9_r165_q.scheme.txt) Z[1/2] | 1719 | — | [276](schemes/st9_r276_q.scheme.txt) Q → [269](schemes/st9_r269_q.scheme.txt) Q → [261](schemes/st9_r261_q.scheme.txt) Q → [259](schemes/st9_r259_q.scheme.txt) Q → [258](schemes/st9_r258_q.scheme.txt) Q → [257](schemes/st9_r257_q.scheme.txt) Z[1/2] → [253](schemes/st9_r253_q.scheme.txt) Q → [252](schemes/st9_r252_q.scheme.txt) Q → [165](schemes/st9_r165_q.scheme.txt) Z[1/2] → [302](schemes/st9_r302_atsc060dbdf39f2ac96530a07fe_zt.scheme.txt) Z_T → [245](schemes/st9_r245_zt.scheme.txt) Z_T → [243](schemes/st9_r243_zt.scheme.txt) Z_T → [242](schemes/st9_r242_zt.scheme.txt) Z_T → [239](schemes/st9_r239_zt.scheme.txt) Z_T → [237](schemes/st9_r237_zt.scheme.txt) Z_T → [201](schemes/st9_r201_zt.scheme.txt) Z_T → [199](schemes/st9_r199_zt.scheme.txt) Z_T → [195](schemes/st9_r195_zt.scheme.txt) Z_T |
| 10 | 550 | [220](schemes/st10_r220_q.scheme.txt) Z[1/2] | 2370 | — | [346](schemes/st10_r346_q.scheme.txt) Z[1/2] → [339](schemes/st10_r339_q.scheme.txt) Z[1/2] → [338](schemes/st10_r338_q.scheme.txt) Z[1/2] → [337](schemes/st10_r337_q.scheme.txt) Z[1/2] → [336](schemes/st10_r336_q.scheme.txt) Z[1/2] → [334](schemes/st10_r334_q.scheme.txt) Z[1/2] → [220](schemes/st10_r220_q.scheme.txt) Z[1/2] → [351](schemes/st10_r351_zt.scheme.txt) Z_T → [316](schemes/st10_r316_zt.scheme.txt) Z_T → [314](schemes/st10_r314_zt.scheme.txt) Z_T → [313](schemes/st10_r313_zt.scheme.txt) Z_T → [312](schemes/st10_r312_zt.scheme.txt) Z_T → [265](schemes/st10_r265_zt.scheme.txt) Z_T → [263](schemes/st10_r263_zt.scheme.txt) Z_T |

### kt

Skew × Skewᵀ (packed symmetric output)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 4 | 24 | [15](../rank-bounds/kt4_r15_flip_z.scheme.txt) Z | 102 | 15 | [15](../rank-bounds/kt4_r15_flip_z.scheme.txt) Z |
| 6 | 90 | [51](schemes/kt6_r51_z.scheme.txt) Z | 503 | — | [57](schemes/kt6_r57_q.scheme.txt) Z_T → [55](schemes/kt6_r55_zt.scheme.txt) Z_T → [54](schemes/kt6_r54_zt.scheme.txt) Z_T → [52](schemes/kt6_r52_z.scheme.txt) Z → [51](schemes/kt6_r51_z.scheme.txt) Z → [53](schemes/kt6_r53_ats4182080981e6380f46e024a6_zt.scheme.txt) Z_T → [52](schemes/kt6_r52_ats21bc6440b9332eff4d24aa6f_zt.scheme.txt) Z_T |
| 7 | 147 | [81](schemes/kt7_r81_z.scheme.txt) Z | 885 | — | [97](schemes/kt7_r97_zt.scheme.txt) Z_T → [96](schemes/kt7_r96_zt.scheme.txt) Z_T → [95](schemes/kt7_r95_zt.scheme.txt) Z_T → [94](schemes/kt7_r94_zt.scheme.txt) Z_T → [92](schemes/kt7_r92_zt.scheme.txt) Z_T → [90](schemes/kt7_r90_zt.scheme.txt) Z_T → [89](schemes/kt7_r89_zt.scheme.txt) Z_T → [88](schemes/kt7_r88_zt.scheme.txt) Z_T → [86](schemes/kt7_r86_q.scheme.txt) Z[1/3] → [84](schemes/kt7_r84_q.scheme.txt) Z[1/3] → [82](schemes/kt7_r82_z.scheme.txt) Z → [81](schemes/kt7_r81_z.scheme.txt) Z |
| 8 | 224 | [126](schemes/kt8_r126_q.scheme.txt) Z[1/3] | 1415 | — | [165](schemes/kt8_r165_q.scheme.txt) Q → [157](schemes/kt8_r157_q.scheme.txt) Q → [151](schemes/kt8_r151_zt.scheme.txt) Z_T → [148](schemes/kt8_r148_q.scheme.txt) Q → [140](schemes/kt8_r140_zt.scheme.txt) Z_T → [139](schemes/kt8_r139_q.scheme.txt) Q → [138](schemes/kt8_r138_zt.scheme.txt) Z_T → [137](schemes/kt8_r137_q.scheme.txt) Z[1/3] → [136](schemes/kt8_r136_zt.scheme.txt) Z_T → [135](schemes/kt8_r135_zt.scheme.txt) Z_T → [133](schemes/kt8_r133_zt.scheme.txt) Z_T → [130](schemes/kt8_r130_zt.scheme.txt) Z_T → [129](schemes/kt8_r129_zt.scheme.txt) Z_T → [128](schemes/kt8_r128_zt.scheme.txt) Z_T → [127](schemes/kt8_r127_q.scheme.txt) Q → [126](schemes/kt8_r126_q.scheme.txt) Z[1/3] |
| 9 | 324 | [180](schemes/kt9_r180_zt.scheme.txt) Z_T | 1747 | — | [247](schemes/kt9_r247_q.scheme.txt) Z[1/2] → [245](schemes/kt9_r245_q.scheme.txt) Q → [244](schemes/kt9_r244_q.scheme.txt) Z[1/2] → [243](schemes/kt9_r243_q.scheme.txt) Q → [240](schemes/kt9_r240_q.scheme.txt) Q → [232](schemes/kt9_r232_zt.scheme.txt) Z_T → [231](schemes/kt9_r231_q.scheme.txt) Q → [230](schemes/kt9_r230_zt.scheme.txt) Z_T → [229](schemes/kt9_r229_q.scheme.txt) Z[1/3] → [228](schemes/kt9_r228_zt.scheme.txt) Z_T → [227](schemes/kt9_r227_zt.scheme.txt) Z_T → [207](schemes/kt9_r207_zt.scheme.txt) Z_T → [191](schemes/kt9_r191_zt.scheme.txt) Z_T → [190](schemes/kt9_r190_zt.scheme.txt) Z_T → [183](schemes/kt9_r183_zt.scheme.txt) Z_T → [182](schemes/kt9_r182_zt.scheme.txt) Z_T → [181](schemes/kt9_r181_zt.scheme.txt) Z_T → [180](schemes/kt9_r180_zt.scheme.txt) Z_T |
| 10 | 450 | [243](schemes/kt10_r243_zt.scheme.txt) Z_T | 2414 | — | [326](schemes/kt10_r326_z.scheme.txt) Z → [322](schemes/kt10_r322_q.scheme.txt) Q → [320](schemes/kt10_r320_q.scheme.txt) Q → [314](schemes/kt10_r314_q.scheme.txt) Q → [311](schemes/kt10_r311_q.scheme.txt) Q → [309](schemes/kt10_r309_q.scheme.txt) Q → [307](schemes/kt10_r307_q.scheme.txt) Q → [324](schemes/kt10_r324_zt.scheme.txt) Z_T → [305](schemes/kt10_r305_q.scheme.txt) Q → [308](schemes/kt10_r308_zt.scheme.txt) Z_T → [302](schemes/kt10_r302_zt.scheme.txt) Z_T → [300](schemes/kt10_r300_zt.scheme.txt) Z_T → [298](schemes/kt10_r298_zt.scheme.txt) Z_T → [297](schemes/kt10_r297_zt.scheme.txt) Z_T → [254](schemes/kt10_r254_zt.scheme.txt) Z_T → [245](schemes/kt10_r245_zt.scheme.txt) Z_T → [244](schemes/kt10_r244_zt.scheme.txt) Z_T → [243](schemes/kt10_r243_zt.scheme.txt) Z_T |

### wt

Skew-off-diag × Transpose (packed symmetric output)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 75 | [40](schemes/wt5_r40_q.scheme.txt) Z[1/2] | 355 | 40 | [42](schemes/wt5_r42_zt.scheme.txt) Z_T → [41](schemes/wt5_r41_zt.scheme.txt) Z_T → [40](schemes/wt5_r40_q.scheme.txt) Z[1/2] |
| 6 | 126 | [66](schemes/wt6_r66_q.scheme.txt) Z[1/2] | 686 | — | [68](schemes/wt6_r68_q.scheme.txt) Q → [67](schemes/wt6_r67_q.scheme.txt) Z[1/2] → [66](schemes/wt6_r66_q.scheme.txt) Z[1/2] → [69](schemes/wt6_r69_ats7044e2218880b3316449471e_zt.scheme.txt) Z_T |
| 7 | 196 | [99](schemes/wt7_r99_q.scheme.txt) Z[1/2] | 907 | — | [105](schemes/wt7_r105_zt.scheme.txt) Z_T → [104](schemes/wt7_r104_q.scheme.txt) Z[1/2] → [99](schemes/wt7_r99_q.scheme.txt) Z[1/2] |
| 8 | 288 | [141](schemes/wt8_r141_q.scheme.txt) Z[1/2] | 1366 | — | [189](schemes/wt8_r189_q.scheme.txt) Q → [177](schemes/wt8_r177_q.scheme.txt) Q → [175](schemes/wt8_r175_q.scheme.txt) Q → [174](schemes/wt8_r174_q.scheme.txt) Q → [173](schemes/wt8_r173_q.scheme.txt) Q → [172](schemes/wt8_r172_q.scheme.txt) Z[1/2] → [152](schemes/wt8_r152_zt.scheme.txt) Z_T → [148](schemes/wt8_r148_zt.scheme.txt) Z_T → [147](schemes/wt8_r147_z.scheme.txt) Z → [141](schemes/wt8_r141_q.scheme.txt) Z[1/2] |
| 9 | 405 | [193](schemes/wt9_r193_q.scheme.txt) Z[1/2] | 1959 | — | [274](schemes/wt9_r274_q.scheme.txt) Q → [272](schemes/wt9_r272_q.scheme.txt) Q → [271](schemes/wt9_r271_q.scheme.txt) Q → [270](schemes/wt9_r270_q.scheme.txt) Q → [265](schemes/wt9_r265_q.scheme.txt) Q → [261](schemes/wt9_r261_zt.scheme.txt) Z_T → [257](schemes/wt9_r257_zt.scheme.txt) Z_T → [245](schemes/wt9_r245_zt.scheme.txt) Z_T → [215](schemes/wt9_r215_zt.scheme.txt) Z_T → [201](schemes/wt9_r201_zt.scheme.txt) Z_T → [193](schemes/wt9_r193_q.scheme.txt) Z[1/2] |
| 10 | 550 | [256](schemes/wt10_r256_q.scheme.txt) Z[1/2] | 2702 | — | [356](schemes/wt10_r356_q.scheme.txt) Q → [355](schemes/wt10_r355_q.scheme.txt) Z[1/2] → [354](schemes/wt10_r354_q.scheme.txt) Q → [352](schemes/wt10_r352_q.scheme.txt) Z[1/2] → [351](schemes/wt10_r351_zt.scheme.txt) Z_T → [337](schemes/wt10_r337_zt.scheme.txt) Z_T → [330](schemes/wt10_r330_zt.scheme.txt) Z_T → [329](schemes/wt10_r329_zt.scheme.txt) Z_T → [317](schemes/wt10_r317_zt.scheme.txt) Z_T → [265](schemes/wt10_r265_zt.scheme.txt) Z_T → [256](schemes/wt10_r256_q.scheme.txt) Z[1/2] |

### ul

Upper × Lower triangular

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 55 | [47](schemes/ul5_r47_zt.scheme.txt) Z_T | 400 | 47 | [48](schemes/ul5_r48_ats2657a1f1e5a4b1a3d1289972_zt.scheme.txt) Z_T → [47](schemes/ul5_r47_zt.scheme.txt) Z_T |
| 6 | 91 | [76](schemes/ul6_r76_zt.scheme.txt) Z_T | 730 | — | [79](schemes/ul6_r79_zt.scheme.txt) Z_T → [78](schemes/ul6_r78_zt.scheme.txt) Z_T → [77](schemes/ul6_r77_zt.scheme.txt) Z_T → [76](schemes/ul6_r76_zt.scheme.txt) Z_T |
| 7 | 140 | [118](schemes/ul7_r118_z.scheme.txt) Z | 1803 | — | [127](schemes/ul7_r127_zt.scheme.txt) Z_T → [126](schemes/ul7_r126_zt.scheme.txt) Z_T → [119](schemes/ul7_r119_z.scheme.txt) Z → [118](schemes/ul7_r118_q.scheme.txt) Z[1/3] → [124](schemes/ul7_r124_zt.scheme.txt) Z_T → [123](schemes/ul7_r123_zt.scheme.txt) Z_T → [118](schemes/ul7_r118_z.scheme.txt) Z |
| 8 | 204 | [170](schemes/ul8_r170_zt.scheme.txt) Z_T | 1749 | — | [191](schemes/ul8_r191_zt.scheme.txt) Z_T → [171](schemes/ul8_r171_z.scheme.txt) Z → [170](schemes/ul8_r170_q.scheme.txt) Z[1/2] → [189](schemes/ul8_r189_zt.scheme.txt) Z_T → [171](schemes/ul8_r171_zt.scheme.txt) Z_T → [170](schemes/ul8_r170_zt.scheme.txt) Z_T |
| 9 | 285 | [236](schemes/ul9_r236_zt.scheme.txt) Z_T | 2582 | — | [251](schemes/ul9_r251_3696e485e2b73b9e_zt.scheme.txt) Z_T → [240](schemes/ul9_r240_zt.scheme.txt) Z_T → [238](schemes/ul9_r238_zt.scheme.txt) Z_T → [237](schemes/ul9_r237_zt.scheme.txt) Z_T → [236](schemes/ul9_r236_zt.scheme.txt) Z_T |
| 10 | 385 | [310](schemes/ul10_r310_zt.scheme.txt) Z_T | 3938 | — | [351](schemes/ul10_r351_f5894e99ef2b8827_zt.scheme.txt) Z_T → [315](schemes/ul10_r315_zt.scheme.txt) Z_T → [311](schemes/ul10_r311_zt.scheme.txt) Z_T → [310](schemes/ul10_r310_zt.scheme.txt) Z_T |

### us

Upper × Symmetric

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 126 | [86](schemes/us6_r86_zt.scheme.txt) Z_T | 1001 | — | [87](schemes/us6_r87_zt.scheme.txt) Z_T → [86](schemes/us6_r86_zt.scheme.txt) Z_T |
| 7 | 196 | [133](schemes/us7_r133_zt.scheme.txt) Z_T | 1657 | — | [135](schemes/us7_r135_zt.scheme.txt) Z_T → [133](schemes/us7_r133_zt.scheme.txt) Z_T |
| 8 | 288 | [196](schemes/us8_r196_zt.scheme.txt) Z_T | 2808 | — | [200](schemes/us8_r200_zt.scheme.txt) Z_T → [199](schemes/us8_r199_zt.scheme.txt) Z_T → [197](schemes/us8_r197_zt.scheme.txt) Z_T → [196](schemes/us8_r196_zt.scheme.txt) Z_T |
| 9 | 405 | [271](schemes/us9_r271_zt.scheme.txt) Z_T | 1947 | — | [313](schemes/us9_r313_b7ff5c03a799bf46_zt.scheme.txt) Z_T → [299](schemes/us9_r299_zt.scheme.txt) Z_T → [273](schemes/us9_r273_z.scheme.txt) Z_T → [271](schemes/us9_r271_zt.scheme.txt) Z_T |
| 10 | 550 | [365](schemes/us10_r365_zt.scheme.txt) Z_T | 2565 | — | [458](schemes/us10_r458_d04b957522aa68e3_zt.scheme.txt) Z_T → [401](schemes/us10_r401_zt.scheme.txt) Z_T → [366](schemes/us10_r366_z.scheme.txt) Z_T → [365](schemes/us10_r365_zt.scheme.txt) Z_T |

### uw

Upper × Skew-off-diag

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 75 | [52](schemes/uw5_r52_zt.scheme.txt) Z_T | 485 | 54 | [53](schemes/uw5_r53_zt.scheme.txt) Z_T → [52](schemes/uw5_r52_zt.scheme.txt) Z_T |
| 6 | 126 | [86](schemes/uw6_r86_zt.scheme.txt) Z_T | 874 | — | [89](schemes/uw6_r89_zt.scheme.txt) Z_T → [88](schemes/uw6_r88_q.scheme.txt) Q → [88](schemes/uw6_r88_zt.scheme.txt) Z_T → [87](schemes/uw6_r87_zt.scheme.txt) Z_T → [86](schemes/uw6_r86_zt.scheme.txt) Z_T |
| 7 | 196 | [133](schemes/uw7_r133_zt.scheme.txt) Z_T | 1595 | — | [138](schemes/uw7_r138_zt.scheme.txt) Z_T → [137](schemes/uw7_r137_q.scheme.txt) Q → [137](schemes/uw7_r137_zt.scheme.txt) Z_T → [136](schemes/uw7_r136_zt.scheme.txt) Z_T → [135](schemes/uw7_r135_zt.scheme.txt) Z_T → [134](schemes/uw7_r134_zt.scheme.txt) Z_T → [133](schemes/uw7_r133_zt.scheme.txt) Z_T |
| 8 | 288 | [196](schemes/uw8_r196_zt.scheme.txt) Z_T | 2940 | — | [202](schemes/uw8_r202_zt.scheme.txt) Z_T → [201](schemes/uw8_r201_zt.scheme.txt) Z_T → [200](schemes/uw8_r200_zt.scheme.txt) Z_T → [199](schemes/uw8_r199_zt.scheme.txt) Z_T → [197](schemes/uw8_r197_zt.scheme.txt) Z_T → [196](schemes/uw8_r196_zt.scheme.txt) Z_T |
| 9 | 405 | [271](schemes/uw9_r271_zt.scheme.txt) Z_T | 1947 | — | [313](schemes/uw9_r313_8d9327c240e2a1fb_zt.scheme.txt) Z_T → [299](schemes/uw9_r299_zt.scheme.txt) Z_T → [273](schemes/uw9_r273_z.scheme.txt) Z_T → [271](schemes/uw9_r271_zt.scheme.txt) Z_T |
| 10 | 550 | [365](schemes/uw10_r365_zt.scheme.txt) Z_T | 2565 | — | [458](schemes/uw10_r458_ff94207decdecf76_zt.scheme.txt) Z_T → [401](schemes/uw10_r401_zt.scheme.txt) Z_T → [366](schemes/uw10_r366_z.scheme.txt) Z_T → [365](schemes/uw10_r365_zt.scheme.txt) Z_T |

### uk

Upper × Skew-symmetric

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 105 | [79](schemes/uk6_r79_zt.scheme.txt) Z_T | 802 | — | [83](schemes/uk6_r83_zt.scheme.txt) Z_T → [82](schemes/uk6_r82_q.scheme.txt) Z[1/2] → [82](schemes/uk6_r82_zt.scheme.txt) Z_T → [81](schemes/uk6_r81_zt.scheme.txt) Z_T → [80](schemes/uk6_r80_q.scheme.txt) Q → [80](schemes/uk6_r80_zt.scheme.txt) Z_T → [79](schemes/uk6_r79_q.scheme.txt) Q → [79](schemes/uk6_r79_zt.scheme.txt) Z_T |
| 7 | 168 | [126](schemes/uk7_r126_zt.scheme.txt) Z_T | 1682 | — | [134](schemes/uk7_r134_zt.scheme.txt) Z_T → [133](schemes/uk7_r133_zt.scheme.txt) Z_T → [131](schemes/uk7_r131_zt.scheme.txt) Z_T → [130](schemes/uk7_r130_zt.scheme.txt) Z_T → [129](schemes/uk7_r129_zt.scheme.txt) Z_T → [128](schemes/uk7_r128_q.scheme.txt) Z[1/3] → [127](schemes/uk7_r127_q.scheme.txt) Q → [128](schemes/uk7_r128_zt.scheme.txt) Z_T → [127](schemes/uk7_r127_zt.scheme.txt) Z_T → [126](schemes/uk7_r126_zt.scheme.txt) Z_T |
| 8 | 252 | [185](schemes/uk8_r185_d3_q.scheme.txt) Z[1/3] | 2486 | — | [208](schemes/uk8_r208_zt.scheme.txt) Z_T → [202](schemes/uk8_r202_zt.scheme.txt) Z_T → [196](schemes/uk8_r196_zt.scheme.txt) Z_T → [195](schemes/uk8_r195_zt.scheme.txt) Z_T → [194](schemes/uk8_r194_zt.scheme.txt) Z_T → [193](schemes/uk8_r193_zt.scheme.txt) Z_T → [192](schemes/uk8_r192_zt.scheme.txt) Z_T → [190](schemes/uk8_r190_zt.scheme.txt) Z_T → [188](schemes/uk8_r188_q.scheme.txt) Q → [187](schemes/uk8_r187_q.scheme.txt) Q → [185](schemes/uk8_r185_q.scheme.txt) Q → [185](schemes/uk8_r185_d3_q.scheme.txt) Z[1/3] → [188](schemes/uk8_r188_zt.scheme.txt) Z_T |
| 9 | 360 | [262](schemes/uk9_r262_zt.scheme.txt) Z_T | 1932 | — | [298](schemes/uk9_r298_f5092af2b05c04ff_zt.scheme.txt) Z_T → [288](schemes/uk9_r288_zt.scheme.txt) Z_T → [265](schemes/uk9_r265_z.scheme.txt) Z → [264](schemes/uk9_r264_z.scheme.txt) Z → [272](schemes/uk9_r272_zt.scheme.txt) Z_T → [262](schemes/uk9_r262_z.scheme.txt) Z → [262](schemes/uk9_r262_zt.scheme.txt) Z_T |
| 10 | 495 | [355](schemes/uk10_r355_zt.scheme.txt) Z_T | 2565 | — | [433](schemes/uk10_r433_a70fe05e79824952_zt.scheme.txt) Z_T → [391](schemes/uk10_r391_zt.scheme.txt) Z_T → [357](schemes/uk10_r357_z.scheme.txt) Z → [356](schemes/uk10_r356_z.scheme.txt) Z → [365](schemes/uk10_r365_zt.scheme.txt) Z_T → [355](schemes/uk10_r355_z.scheme.txt) Z → [355](schemes/uk10_r355_zt.scheme.txt) Z_T |

### sl

Symmetric × Lower triangular (additional ATS family)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 75 | [52](schemes/sl5_r52_zt.scheme.txt) Z_T | 444 | — | [54](schemes/sl5_r54_atsa6d0ef53c39596da40f29edc_zt.scheme.txt) Z_T → [53](schemes/sl5_r53_ats9a3f215ab3db6eb21493eccd_zt.scheme.txt) Z_T → [52](schemes/sl5_r52_atsd013f2252dd4e9fe2d2a328b_q.scheme.txt) Z[1/3] → [52](schemes/sl5_r52_ats173359d0fd4398829fb9fd58_zt.scheme.txt) Z_T → [52](schemes/sl5_r52_zt.scheme.txt) Z_T |

### ug

Upper × General (TRMM; isomorphic to `gt` over every ring)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 4 | 40 | [34](schemes/ug4_r34_rec12_zt.scheme.txt) Z_T | 350 | 34 | [34](schemes/ug4_r34_rec12_zt.scheme.txt) Z_T |
| 5 | 75 | [63](schemes/ug5_r63_zt.scheme.txt) Z_T | 593 | 63 | [68](schemes/ug5_r68_ats29f97c322097a5a15cc592a1_zt.scheme.txt) Z_T → [63](schemes/ug5_r63_zt.scheme.txt) Z_T |
| 6 | 126 | [102](schemes/ug6_r102_q.scheme.txt) Z[1/3] | 1771 | — | [110](schemes/ug6_r110_zt.scheme.txt) Z_T → [108](schemes/ug6_r108_q.scheme.txt) Z[1/2] → [107](schemes/ug6_r107_q.scheme.txt) Q → [106](schemes/ug6_r106_q.scheme.txt) Q → [109](schemes/ug6_r109_zt.scheme.txt) Z_T → [108](schemes/ug6_r108_zt.scheme.txt) Z_T → [106](schemes/ug6_r106_isotwin_q.scheme.txt) Q → [107](schemes/ug6_r107_zt.scheme.txt) Z_T → [106](schemes/ug6_r106_zt.scheme.txt) Z_T → [105](schemes/ug6_r105_zt.scheme.txt) Z_T → [104](schemes/ug6_r104_q.scheme.txt) Q → [104](schemes/ug6_r104_zt.scheme.txt) Z_T → [103](schemes/ug6_r103_q.scheme.txt) Q → [103](schemes/ug6_r103_zt.scheme.txt) Z_T → [102](schemes/ug6_r102_q.scheme.txt) Z[1/3] |
| 7 | 196 | [159](schemes/ug7_r159_zt.scheme.txt) Z_T | 3023 | — | [176](schemes/ug7_r176_q.scheme.txt) Z[1/2] → [174](schemes/ug7_r174_q.scheme.txt) Q → [178](schemes/ug7_r178_zt.scheme.txt) Z_T → [177](schemes/ug7_r177_zt.scheme.txt) Z_T → [167](schemes/ug7_r167_zt.scheme.txt) Z_T → [166](schemes/ug7_r166_zt.scheme.txt) Z_T → [165](schemes/ug7_r165_zt.scheme.txt) Z_T → [164](schemes/ug7_r164_zt.scheme.txt) Z_T → [163](schemes/ug7_r163_zt.scheme.txt) Z_T → [161](schemes/ug7_r161_zt.scheme.txt) Z_T → [160](schemes/ug7_r160_zt.scheme.txt) Z_T → [159](schemes/ug7_r159_zt.scheme.txt) Z_T |
| 8 | 288 | [222](schemes/ug8_r222_zt.scheme.txt) Z_T | 4435 | — | [234](schemes/ug8_r234_z.scheme.txt) Z → [232](schemes/ug8_r232_q.scheme.txt) Z[1/2] → [233](schemes/ug8_r233_zt.scheme.txt) Z_T → [226](schemes/ug8_r226_zt.scheme.txt) Z_T → [225](schemes/ug8_r225_zt.scheme.txt) Z_T → [223](schemes/ug8_r223_zt.scheme.txt) Z_T → [222](schemes/ug8_r222_zt.scheme.txt) Z_T |
| 9 | 405 | [325](schemes/ug9_r325_zt.scheme.txt) Z_T | 3830 | — | [339](schemes/ug9_r339_d857a966e6d6_zt.scheme.txt) Z_T → [332](schemes/ug9_r332_zt.scheme.txt) Z_T → [327](schemes/ug9_r327_zt.scheme.txt) Z_T → [325](schemes/ug9_r325_zt.scheme.txt) Z_T |
| 10 | 550 | [424](schemes/ug10_r424_zt.scheme.txt) Z_T | 6310 | — | [484](schemes/ug10_r484_b88a8799b996_zt.scheme.txt) Z_T → [425](schemes/ug10_r425_zt.scheme.txt) Z_T → [424](schemes/ug10_r424_zt.scheme.txt) Z_T |

### gt

General × Generalᵀ (SYRK; isomorphic to `ug` over every ring)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 4 | 40 | [34](schemes/gt4_r34_isotwin_zt.scheme.txt) Z_T | 350 | 34 | [34](schemes/gt4_r34_isotwin_zt.scheme.txt) Z_T |
| 5 | 75 | [63](schemes/gt5_r63_zt.scheme.txt) Z_T | 593 | 63 | [68](schemes/gt5_r68_atsd0204218449bde362744bf7f_zt.scheme.txt) Z_T → [63](schemes/gt5_r63_zt.scheme.txt) Z_T |
| 6 | 126 | [102](schemes/gt6_r102_q.scheme.txt) Z[1/3] | 1888 | — | [109](schemes/gt6_r109_q.scheme.txt) Q → [112](schemes/gt6_r112_zt.scheme.txt) Z_T → [106](schemes/gt6_r106_q.scheme.txt) Q → [110](schemes/gt6_r110_zt.scheme.txt) Z_T → [109](schemes/gt6_r109_zt.scheme.txt) Z_T → [108](schemes/gt6_r108_zt.scheme.txt) Z_T → [106](schemes/gt6_r106_zt.scheme.txt) Z_T → [105](schemes/gt6_r105_zt.scheme.txt) Z_T → [104](schemes/gt6_r104_q.scheme.txt) Q → [104](schemes/gt6_r104_zt.scheme.txt) Z_T → [103](schemes/gt6_r103_q.scheme.txt) Q → [103](schemes/gt6_r103_zt.scheme.txt) Z_T → [102](schemes/gt6_r102_q.scheme.txt) Z[1/3] |
| 7 | 196 | [159](schemes/gt7_r159_zt.scheme.txt) Z_T | 3023 | — | [176](schemes/gt7_r176_q.scheme.txt) Z[1/2] → [174](schemes/gt7_r174_q.scheme.txt) Q → [178](schemes/gt7_r178_zt.scheme.txt) Z_T → [177](schemes/gt7_r177_zt.scheme.txt) Z_T → [167](schemes/gt7_r167_zt.scheme.txt) Z_T → [166](schemes/gt7_r166_zt.scheme.txt) Z_T → [165](schemes/gt7_r165_zt.scheme.txt) Z_T → [164](schemes/gt7_r164_zt.scheme.txt) Z_T → [163](schemes/gt7_r163_zt.scheme.txt) Z_T → [161](schemes/gt7_r161_zt.scheme.txt) Z_T → [160](schemes/gt7_r160_zt.scheme.txt) Z_T → [159](schemes/gt7_r159_zt.scheme.txt) Z_T |
| 8 | 288 | [222](schemes/gt8_r222_zt.scheme.txt) Z_T | 4435 | — | [234](schemes/gt8_r234_z.scheme.txt) Z → [232](schemes/gt8_r232_q.scheme.txt) Z[1/2] → [233](schemes/gt8_r233_zt.scheme.txt) Z_T → [226](schemes/gt8_r226_zt.scheme.txt) Z_T → [225](schemes/gt8_r225_zt.scheme.txt) Z_T → [223](schemes/gt8_r223_zt.scheme.txt) Z_T → [222](schemes/gt8_r222_zt.scheme.txt) Z_T |
| 9 | 405 | [325](schemes/gt9_r325_zt.scheme.txt) Z_T | 3830 | — | [339](schemes/gt9_r339_d857a966e6d6_zt.scheme.txt) Z_T → [332](schemes/gt9_r332_zt.scheme.txt) Z_T → [327](schemes/gt9_r327_zt.scheme.txt) Z_T → [325](schemes/gt9_r325_zt.scheme.txt) Z_T |
| 10 | 550 | [424](schemes/gt10_r424_zt.scheme.txt) Z_T | 6310 | — | [484](schemes/gt10_r484_b88a8799b996_zt.scheme.txt) Z_T → [425](schemes/gt10_r425_zt.scheme.txt) Z_T → [424](schemes/gt10_r424_zt.scheme.txt) Z_T |

### sg

Symmetric × General (SYMM)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 3 | 27 | [18](../rank-bounds/sg3_r18_trace_zt.scheme.txt) Z_T | 90 | 18 | [18](../rank-bounds/sg3_r18_trace_zt.scheme.txt) Z_T |
| 5 | 125 | [75](schemes/sg5_r75_zt.scheme.txt) Z_T | 650 | 75 | [75](schemes/sg5_r75_ats9151f467314e1f7746d3fc64_zt.scheme.txt) Z_T → [75](schemes/sg5_r75_zt.scheme.txt) Z_T |
| 6 | 216 | [126](schemes/sg6_r126_zt.scheme.txt) Z_T | 1493 | — | [126](schemes/sg6_r126_zt.scheme.txt) Z_T |
| 7 | 343 | [196](schemes/sg7_r196_zt.scheme.txt) Z_T | 2618 | — | [196](schemes/sg7_r196_zt.scheme.txt) Z_T |
| 8 | 512 | [288](schemes/sg8_r288_zt.scheme.txt) Z_T | 1760 | — | [342](schemes/sg8_r342_zt.scheme.txt) Z_T → [314](schemes/sg8_r314_zt.scheme.txt) Z_T → [305](schemes/sg8_r305_zt.scheme.txt) Z_T → [303](schemes/sg8_r303_zt.scheme.txt) Z_T → [302](schemes/sg8_r302_zt.scheme.txt) Z_T → [292](schemes/sg8_r292_zt.scheme.txt) Z_T → [291](schemes/sg8_r291_zt.scheme.txt) Z_T → [288](schemes/sg8_r288_zt.scheme.txt) Z_T |
| 9 | 729 | [405](schemes/sg9_r405_9b1ebd03c817_zt.scheme.txt) Z_T | 7495 | — | [405](schemes/sg9_r405_9b1ebd03c817_zt.scheme.txt) Z_T |
| 10 | 1000 | [550](schemes/sg10_r550_zt.scheme.txt) Z_T | 3450 | — | [551](schemes/sg10_r551_62b13122ded5_zt.scheme.txt) Z_T → [550](schemes/sg10_r550_zt.scheme.txt) Z_T |

### wg

Skew-off-diag × General

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 3 | 27 | [18](../rank-bounds/wg3_r18_trace_zt.scheme.txt) Z_T | 90 | 18 | [18](../rank-bounds/wg3_r18_trace_zt.scheme.txt) Z_T |
| 6 | 216 | [126](schemes/wg6_r126_zt.scheme.txt) Z_T | 1468 | — | [126](schemes/wg6_r126_zt.scheme.txt) Z_T |
| 7 | 343 | [196](schemes/wg7_r196_zt.scheme.txt) Z_T | 2755 | — | [196](schemes/wg7_r196_zt.scheme.txt) Z_T |
| 8 | 512 | [288](schemes/wg8_r288_zt.scheme.txt) Z_T | 1760 | — | [339](schemes/wg8_r339_zt.scheme.txt) Z_T → [314](schemes/wg8_r314_zt.scheme.txt) Z_T → [310](schemes/wg8_r310_zt.scheme.txt) Z_T → [307](schemes/wg8_r307_zt.scheme.txt) Z_T → [298](schemes/wg8_r298_zt.scheme.txt) Z_T → [291](schemes/wg8_r291_zt.scheme.txt) Z_T → [289](schemes/wg8_r289_zt.scheme.txt) Z_T → [288](schemes/wg8_r288_zt.scheme.txt) Z_T |
| 9 | 729 | [405](schemes/wg9_r405_7a9bd29af97c_zt.scheme.txt) Z_T | 7392 | — | [405](schemes/wg9_r405_7a9bd29af97c_zt.scheme.txt) Z_T |
| 10 | 1000 | [550](schemes/wg10_r550_1bfa2ba45236_zt.scheme.txt) Z_T | 10907 | — | [550](schemes/wg10_r550_1bfa2ba45236_zt.scheme.txt) Z_T |

### kg

Skew-symmetric × General

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 180 | [120](schemes/kg6_r120_zt.scheme.txt) Z_T | 720 | — | [126](schemes/kg6_r126_zt.scheme.txt) Z_T → [120](schemes/kg6_r120_zt.scheme.txt) Z_T |
| 7 | 294 | [189](schemes/kg7_r189_zt.scheme.txt) Z_T | 1176 | — | [196](schemes/kg7_r196_zt.scheme.txt) Z_T → [189](schemes/kg7_r189_zt.scheme.txt) Z_T |
| 8 | 448 | [280](schemes/kg8_r280_zt.scheme.txt) Z_T | 1792 | — | [339](schemes/kg8_r339_zt.scheme.txt) Z_T → [314](schemes/kg8_r314_zt.scheme.txt) Z_T → [310](schemes/kg8_r310_zt.scheme.txt) Z_T → [307](schemes/kg8_r307_zt.scheme.txt) Z_T → [298](schemes/kg8_r298_zt.scheme.txt) Z_T → [291](schemes/kg8_r291_zt.scheme.txt) Z_T → [289](schemes/kg8_r289_zt.scheme.txt) Z_T → [280](schemes/kg8_r280_zt.scheme.txt) Z_T |
| 9 | 648 | [396](schemes/kg9_r396_zt.scheme.txt) Z_T | 2592 | — | [473](schemes/kg9_r473_19394418c010_zt.scheme.txt) Z_T → [396](schemes/kg9_r396_zt.scheme.txt) Z_T |
| 10 | 900 | [540](schemes/kg10_r540_zt.scheme.txt) Z_T | 3600 | — | [722](schemes/kg10_r722_4647d309471b_zt.scheme.txt) Z_T → [540](schemes/kg10_r540_zt.scheme.txt) Z_T |

### ss

Symmetric × Symmetric

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 125 | [56](schemes/ss5_r56_atsc55d33bff53686f739224fc8_q.scheme.txt) Z[1/2] | 740 | 59 | [58](schemes/ss5_r58_q.scheme.txt) Z[1/2] → [65](schemes/ss5_r65_ats5c75ff0993a52789dd5d512f_zt.scheme.txt) Z_T → [64](schemes/ss5_r64_ats5143c59789fd481f897044fd_zt.scheme.txt) Z_T → [63](schemes/ss5_r63_ats97a5158c5f9f8ba00a83fbaf_zt.scheme.txt) Z_T → [56](schemes/ss5_r56_atsc55d33bff53686f739224fc8_q.scheme.txt) Z[1/2] |
| 6 | 216 | [95](schemes/ss6_r95_q.scheme.txt) Q | 1490 | — | [101](schemes/ss6_r101_z.scheme.txt) Z → [97](schemes/ss6_r97_q.scheme.txt) Z[1/2] → [95](schemes/ss6_r95_q.scheme.txt) Q → [111](schemes/ss6_r111_zt.scheme.txt) Z_T → [105](schemes/ss6_r105_zt.scheme.txt) Z_T |
| 7 | 343 | [149](schemes/ss7_r149_q.scheme.txt) Q | 2413 | — | [194](schemes/ss7_r194_zt.scheme.txt) Z_T → [184](schemes/ss7_r184_zt.scheme.txt) Z_T → [161](schemes/ss7_r161_q.scheme.txt) Z[1/2] → [177](schemes/ss7_r177_zt.scheme.txt) Z_T → [175](schemes/ss7_r175_zt.scheme.txt) Z_T → [173](schemes/ss7_r173_zt.scheme.txt) Z_T → [158](schemes/ss7_r158_q.scheme.txt) Q → [154](schemes/ss7_r154_q.scheme.txt) Q → [153](schemes/ss7_r153_q.scheme.txt) Q → [152](schemes/ss7_r152_q.scheme.txt) Z[1/3] → [151](schemes/ss7_r151_q.scheme.txt) Z[1/3] → [169](schemes/ss7_r169_zt.scheme.txt) Z_T → [161](schemes/ss7_r161_zt.scheme.txt) Z_T → [150](schemes/ss7_r150_q.scheme.txt) Q → [149](schemes/ss7_r149_q.scheme.txt) Q → [160](schemes/ss7_r160_zt.scheme.txt) Z_T |
| 8 | 512 | [220](schemes/ss8_r220_q.scheme.txt) Z[1/3] | 3400 | — | [342](schemes/ss8_r342_zt.scheme.txt) Z_T → [333](schemes/ss8_r333_zt.scheme.txt) Z_T → [322](schemes/ss8_r322_zt.scheme.txt) Z_T → [316](schemes/ss8_r316_zt.scheme.txt) Z_T → [295](schemes/ss8_r295_zt.scheme.txt) Z_T → [286](schemes/ss8_r286_zt.scheme.txt) Z_T → [232](schemes/ss8_r232_q.scheme.txt) Z[1/2] → [269](schemes/ss8_r269_zt.scheme.txt) Z_T → [267](schemes/ss8_r267_zt.scheme.txt) Z_T → [266](schemes/ss8_r266_zt.scheme.txt) Z_T → [260](schemes/ss8_r260_zt.scheme.txt) Z_T → [230](schemes/ss8_r230_q.scheme.txt) Q → [229](schemes/ss8_r229_q.scheme.txt) Z[1/3] → [221](schemes/ss8_r221_q.scheme.txt) Z[1/3] → [220](schemes/ss8_r220_q.scheme.txt) Z[1/3] → [259](schemes/ss8_r259_zt.scheme.txt) Z_T → [257](schemes/ss8_r257_zt.scheme.txt) Z_T → [249](schemes/ss8_r249_zt.scheme.txt) Z_T → [236](schemes/ss8_r236_zt.scheme.txt) Z_T → [235](schemes/ss8_r235_zt.scheme.txt) Z_T → [234](schemes/ss8_r234_zt.scheme.txt) Z_T → [233](schemes/ss8_r233_zt.scheme.txt) Z_T → [232](schemes/ss8_r232_zt.scheme.txt) Z_T → [231](schemes/ss8_r231_zt.scheme.txt) Z_T |
| 9 | 729 | [319](schemes/ss9_r319_zt.scheme.txt) Z_T | 4290 | — | [350](schemes/ss9_r350_2f43303c34e2_zt.scheme.txt) Z_T → [321](schemes/ss9_r321_aa8bbca29c08_q.scheme.txt) Z[1/2] → [321](schemes/ss9_r321_z.scheme.txt) Z → [321](schemes/ss9_r321_zt.scheme.txt) Z_T → [320](schemes/ss9_r320_zt.scheme.txt) Z_T → [319](schemes/ss9_r319_q.scheme.txt) Q → [319](schemes/ss9_r319_zt.scheme.txt) Z_T |
| 10 | 1000 | [428](schemes/ss10_r428_zt.scheme.txt) Z_T | 5583 | — | [496](schemes/ss10_r496_85531e899a75_zt.scheme.txt) Z_T → [430](schemes/ss10_r430_7c404d9e4d9c_q.scheme.txt) Z[1/2] → [430](schemes/ss10_r430_z.scheme.txt) Z → [430](schemes/ss10_r430_zt.scheme.txt) Z_T → [429](schemes/ss10_r429_zt.scheme.txt) Z_T → [428](schemes/ss10_r428_q.scheme.txt) Q → [428](schemes/ss10_r428_zt.scheme.txt) Z_T |

### sw

Symmetric × Skew-off-diag

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 4 | 64 | [31](schemes/sw4_r31_q.scheme.txt) Z[1/2] | 315 | 31 | [33](schemes/sw4_r33_zt.scheme.txt) Z_T → [32](schemes/sw4_r32_q.scheme.txt) Z[1/2] → [31](schemes/sw4_r31_q.scheme.txt) Z[1/2] |
| 5 | 125 | [60](schemes/sw5_r60_q.scheme.txt) Z[1/2] | 810 | 64 | [61](schemes/sw5_r61_q.scheme.txt) Z[1/2] → [60](schemes/sw5_r60_q.scheme.txt) Z[1/2] → [66](schemes/sw5_r66_ats064640bed8b46d5dce7812d3_zt.scheme.txt) Z_T |
| 6 | 216 | [103](schemes/sw6_r103_q.scheme.txt) Z[1/2] | 1193 | — | [118](schemes/sw6_r118_zt.scheme.txt) Z_T → [117](schemes/sw6_r117_q.scheme.txt) Q → [117](schemes/sw6_r117_zt.scheme.txt) Z_T → [113](schemes/sw6_r113_zt.scheme.txt) Z_T → [112](schemes/sw6_r112_zt.scheme.txt) Z_T → [111](schemes/sw6_r111_zt.scheme.txt) Z_T → [110](schemes/sw6_r110_zt.scheme.txt) Z_T → [107](schemes/sw6_r107_zt.scheme.txt) Z_T → [105](schemes/sw6_r105_zt.scheme.txt) Z_T → [103](schemes/sw6_r103_q.scheme.txt) Z[1/2] |
| 7 | 343 | [159](schemes/sw7_r159_q.scheme.txt) Z[1/2] | 2011 | — | [228](schemes/sw7_r228_q.scheme.txt) Q → [189](schemes/sw7_r189_zt.scheme.txt) Z_T → [184](schemes/sw7_r184_zt.scheme.txt) Z_T → [180](schemes/sw7_r180_zt.scheme.txt) Z_T → [176](schemes/sw7_r176_zt.scheme.txt) Z_T → [175](schemes/sw7_r175_zt.scheme.txt) Z_T → [174](schemes/sw7_r174_zt.scheme.txt) Z_T → [172](schemes/sw7_r172_zt.scheme.txt) Z_T → [170](schemes/sw7_r170_zt.scheme.txt) Z_T → [167](schemes/sw7_r167_zt.scheme.txt) Z_T → [166](schemes/sw7_r166_zt.scheme.txt) Z_T → [164](schemes/sw7_r164_zt.scheme.txt) Z_T → [161](schemes/sw7_r161_zt.scheme.txt) Z_T → [159](schemes/sw7_r159_q.scheme.txt) Z[1/2] |
| 8 | 512 | [230](schemes/sw8_r230_q.scheme.txt) Z[1/2] | 2848 | — | [327](schemes/sw8_r327_zt.scheme.txt) Z_T → [306](schemes/sw8_r306_zt.scheme.txt) Z_T → [291](schemes/sw8_r291_zt.scheme.txt) Z_T → [289](schemes/sw8_r289_zt.scheme.txt) Z_T → [284](schemes/sw8_r284_zt.scheme.txt) Z_T → [272](schemes/sw8_r272_zt.scheme.txt) Z_T → [269](schemes/sw8_r269_zt.scheme.txt) Z_T → [268](schemes/sw8_r268_zt.scheme.txt) Z_T → [267](schemes/sw8_r267_zt.scheme.txt) Z_T → [266](schemes/sw8_r266_zt.scheme.txt) Z_T → [255](schemes/sw8_r255_zt.scheme.txt) Z_T → [252](schemes/sw8_r252_zt.scheme.txt) Z_T → [248](schemes/sw8_r248_zt.scheme.txt) Z_T → [244](schemes/sw8_r244_zt.scheme.txt) Z_T → [240](schemes/sw8_r240_zt.scheme.txt) Z_T → [239](schemes/sw8_r239_zt.scheme.txt) Z_T → [238](schemes/sw8_r238_q.scheme.txt) Q → [236](schemes/sw8_r236_zt.scheme.txt) Z_T → [235](schemes/sw8_r235_zt.scheme.txt) Z_T → [234](schemes/sw8_r234_zt.scheme.txt) Z_T → [233](schemes/sw8_r233_zt.scheme.txt) Z_T → [232](schemes/sw8_r232_zt.scheme.txt) Z_T → [230](schemes/sw8_r230_q.scheme.txt) Z[1/2] |
| 9 | 729 | [319](schemes/sw9_r319_q.scheme.txt) Z[1/2] | 3929 | — | [349](schemes/sw9_r349_35efb98d1fdc_zt.scheme.txt) Z_T → [321](schemes/sw9_r321_z.scheme.txt) Z → [321](schemes/sw9_r321_zt.scheme.txt) Z_T → [319](schemes/sw9_r319_q.scheme.txt) Z[1/2] |
| 10 | 1000 | [428](schemes/sw10_r428_q.scheme.txt) Z[1/2] | 5288 | — | [496](schemes/sw10_r496_598b96f8fc7b_zt.scheme.txt) Z_T → [475](schemes/sw10_r475_q.scheme.txt) Z[1/2] → [473](schemes/sw10_r473_q.scheme.txt) Q → [430](schemes/sw10_r430_z.scheme.txt) Z → [430](schemes/sw10_r430_zt.scheme.txt) Z_T → [428](schemes/sw10_r428_q.scheme.txt) Z[1/2] |

### ww

Skew-off-diag × Skew-off-diag

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 125 | [60](schemes/ww5_r60_q.scheme.txt) Z[1/2] | 654 | 68 | [66](schemes/ww5_r66_q.scheme.txt) Q → [65](schemes/ww5_r65_zt.scheme.txt) Z_T → [64](schemes/ww5_r64_q.scheme.txt) Z[1/2] → [64](schemes/ww5_r64_ats3228b18dcbdda27792df7ea2_zt.scheme.txt) Z_T → [61](schemes/ww5_r61_q.scheme.txt) Z[1/2] → [60](schemes/ww5_r60_q.scheme.txt) Z[1/2] |
| 6 | 216 | [104](schemes/ww6_r104_q.scheme.txt) Z[1/2] | 1185 | — | [119](schemes/ww6_r119_zt.scheme.txt) Z_T → [117](schemes/ww6_r117_q.scheme.txt) Q → [116](schemes/ww6_r116_q.scheme.txt) Z[1/2] → [115](schemes/ww6_r115_q.scheme.txt) Z[1/2] → [114](schemes/ww6_r114_q.scheme.txt) Z[1/2] → [118](schemes/ww6_r118_zt.scheme.txt) Z_T → [116](schemes/ww6_r116_zt.scheme.txt) Z_T → [115](schemes/ww6_r115_zt.scheme.txt) Z_T → [111](schemes/ww6_r111_zt.scheme.txt) Z_T → [105](schemes/ww6_r105_zt.scheme.txt) Z_T → [104](schemes/ww6_r104_q.scheme.txt) Z[1/2] |
| 7 | 343 | [159](schemes/ww7_r159_q.scheme.txt) Z[1/2] | 2033 | — | [188](schemes/ww7_r188_zt.scheme.txt) Z_T → [183](schemes/ww7_r183_zt.scheme.txt) Z_T → [181](schemes/ww7_r181_zt.scheme.txt) Z_T → [169](schemes/ww7_r169_zt.scheme.txt) Z_T → [161](schemes/ww7_r161_zt.scheme.txt) Z_T → [160](schemes/ww7_r160_q.scheme.txt) Q → [159](schemes/ww7_r159_q.scheme.txt) Z[1/2] |
| 8 | 512 | [231](schemes/ww8_r231_q.scheme.txt) Z[1/2] | 2874 | — | [327](schemes/ww8_r327_zt.scheme.txt) Z_T → [316](schemes/ww8_r316_zt.scheme.txt) Z_T → [276](schemes/ww8_r276_zt.scheme.txt) Z_T → [274](schemes/ww8_r274_zt.scheme.txt) Z_T → [273](schemes/ww8_r273_zt.scheme.txt) Z_T → [272](schemes/ww8_r272_zt.scheme.txt) Z_T → [270](schemes/ww8_r270_zt.scheme.txt) Z_T → [269](schemes/ww8_r269_zt.scheme.txt) Z_T → [268](schemes/ww8_r268_zt.scheme.txt) Z_T → [267](schemes/ww8_r267_zt.scheme.txt) Z_T → [260](schemes/ww8_r260_zt.scheme.txt) Z_T → [259](schemes/ww8_r259_zt.scheme.txt) Z_T → [257](schemes/ww8_r257_zt.scheme.txt) Z_T → [249](schemes/ww8_r249_zt.scheme.txt) Z_T → [236](schemes/ww8_r236_zt.scheme.txt) Z_T → [235](schemes/ww8_r235_zt.scheme.txt) Z_T → [234](schemes/ww8_r234_zt.scheme.txt) Z_T → [233](schemes/ww8_r233_zt.scheme.txt) Z_T → [232](schemes/ww8_r232_zt.scheme.txt) Z_T → [231](schemes/ww8_r231_q.scheme.txt) Z[1/2] |
| 9 | 729 | [320](schemes/ww9_r320_q.scheme.txt) Z[1/2] | 3959 | — | [346](schemes/ww9_r346_b3d012eee696_zt.scheme.txt) Z_T → [321](schemes/ww9_r321_z.scheme.txt) Z → [321](schemes/ww9_r321_zt.scheme.txt) Z_T → [320](schemes/ww9_r320_q.scheme.txt) Z[1/2] |
| 10 | 1000 | [428](schemes/ww10_r428_zt.scheme.txt) Z_T | 5939 | — | [492](schemes/ww10_r492_ac6f2f581336_zt.scheme.txt) Z_T → [466](schemes/ww10_r466_q.scheme.txt) Z[1/2] → [430](schemes/ww10_r430_z.scheme.txt) Z → [430](schemes/ww10_r430_zt.scheme.txt) Z_T → [429](schemes/ww10_r429_q.scheme.txt) Z[1/2] → [428](schemes/ww10_r428_zt.scheme.txt) Z_T |

### sk

Symmetric × Skew-symmetric

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 6 | 180 | [85](schemes/sk6_r85_z.scheme.txt) Z | 1219 | — | [89](schemes/sk6_r89_q.scheme.txt) Q → [101](schemes/sk6_r101_zt.scheme.txt) Z_T → [100](schemes/sk6_r100_zt.scheme.txt) Z_T → [97](schemes/sk6_r97_zt.scheme.txt) Z_T → [94](schemes/sk6_r94_zt.scheme.txt) Z_T → [93](schemes/sk6_r93_zt.scheme.txt) Z_T → [89](schemes/sk6_r89_z.scheme.txt) Z → [85](schemes/sk6_r85_z.scheme.txt) Z → [91](schemes/sk6_r91_zt.scheme.txt) Z_T |
| 7 | 294 | [133](schemes/sk7_r133_z.scheme.txt) Z | 2014 | — | [201](schemes/sk7_r201_q.scheme.txt) Q → [178](schemes/sk7_r178_q.scheme.txt) Q → [162](schemes/sk7_r162_zt.scheme.txt) Z_T → [161](schemes/sk7_r161_zt.scheme.txt) Z_T → [160](schemes/sk7_r160_zt.scheme.txt) Z_T → [158](schemes/sk7_r158_zt.scheme.txt) Z_T → [156](schemes/sk7_r156_q.scheme.txt) Q → [149](schemes/sk7_r149_q.scheme.txt) Z[1/3] → [142](schemes/sk7_r142_q.scheme.txt) Z[1/3] → [157](schemes/sk7_r157_zt.scheme.txt) Z_T → [156](schemes/sk7_r156_zt.scheme.txt) Z_T → [142](schemes/sk7_r142_z.scheme.txt) Z → [133](schemes/sk7_r133_z.scheme.txt) Z → [154](schemes/sk7_r154_zt.scheme.txt) Z_T → [147](schemes/sk7_r147_zt.scheme.txt) Z_T |
| 8 | 448 | [196](schemes/sk8_r196_z.scheme.txt) Z | 3358 | — | [287](schemes/sk8_r287_zt.scheme.txt) Z_T → [244](schemes/sk8_r244_zt.scheme.txt) Z_T → [243](schemes/sk8_r243_zt.scheme.txt) Z_T → [242](schemes/sk8_r242_zt.scheme.txt) Z_T → [241](schemes/sk8_r241_zt.scheme.txt) Z_T → [240](schemes/sk8_r240_zt.scheme.txt) Z_T → [236](schemes/sk8_r236_q.scheme.txt) Q → [235](schemes/sk8_r235_q.scheme.txt) Q → [234](schemes/sk8_r234_q.scheme.txt) Q → [229](schemes/sk8_r229_q.scheme.txt) Q → [224](schemes/sk8_r224_q.scheme.txt) Z[1/3] → [221](schemes/sk8_r221_z.scheme.txt) Z → [220](schemes/sk8_r220_q.scheme.txt) Q → [219](schemes/sk8_r219_q.scheme.txt) Z[1/3] → [218](schemes/sk8_r218_q.scheme.txt) Z[1/3] → [215](schemes/sk8_r215_q.scheme.txt) Z[1/3] → [232](schemes/sk8_r232_zt.scheme.txt) Z_T → [228](schemes/sk8_r228_zt.scheme.txt) Z_T → [227](schemes/sk8_r227_zt.scheme.txt) Z_T → [226](schemes/sk8_r226_zt.scheme.txt) Z_T → [196](schemes/sk8_r196_z.scheme.txt) Z → [224](schemes/sk8_r224_zt.scheme.txt) Z_T → [216](schemes/sk8_r216_zt.scheme.txt) Z_T |
| 9 | 648 | [276](schemes/sk9_r276_z.scheme.txt) Z | 5278 | — | [418](schemes/sk9_r418_ef103a50f9a3218d_zt.scheme.txt) Z_T → [390](schemes/sk9_r390_zt.scheme.txt) Z_T → [335](schemes/sk9_r335_zt.scheme.txt) Z_T → [276](schemes/sk9_r276_z.scheme.txt) Z → [312](schemes/sk9_r312_zt.scheme.txt) Z_T → [310](schemes/sk9_r310_zt.scheme.txt) Z_T → [306](schemes/sk9_r306_ats8f73649e6587b17159db2842_zt.scheme.txt) Z_T |
| 10 | 900 | [375](schemes/sk10_r375_z.scheme.txt) Z | 7918 | — | [661](schemes/sk10_r661_c21701f85c516980_zt.scheme.txt) Z_T → [482](schemes/sk10_r482_zt.scheme.txt) Z_T → [480](schemes/sk10_r480_zt.scheme.txt) Z_T → [375](schemes/sk10_r375_z.scheme.txt) Z → [420](schemes/sk10_r420_zt.scheme.txt) Z_T → [418](schemes/sk10_r418_zt.scheme.txt) Z_T → [416](schemes/sk10_r416_ats4849305a6f7cc60be489b303_zt.scheme.txt) Z_T |

### kk

Skew-symmetric × Skew-symmetric

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 80 | [45](schemes/kk5_r45_zt.scheme.txt) Z_T | 493 | 48 | [47](schemes/kk5_r47_q.scheme.txt) Z[1/2] → [45](schemes/kk5_r45_z.scheme.txt) Z → [45](schemes/kk5_r45_zt.scheme.txt) Z_T |
| 6 | 150 | [82](schemes/kk6_r82_zt.scheme.txt) Z_T | 770 | — | [102](schemes/kk6_r102_zt.scheme.txt) Z_T → [99](schemes/kk6_r99_zt.scheme.txt) Z_T → [98](schemes/kk6_r98_q.scheme.txt) Z[1/2] → [97](schemes/kk6_r97_zt.scheme.txt) Z_T → [96](schemes/kk6_r96_zt.scheme.txt) Z_T → [86](schemes/kk6_r86_zt.scheme.txt) Z_T → [82](schemes/kk6_r82_zt.scheme.txt) Z_T |
| 7 | 252 | [135](schemes/kk7_r135_zt.scheme.txt) Z_T | 1566 | — | [170](schemes/kk7_r170_zt.scheme.txt) Z_T → [169](schemes/kk7_r169_zt.scheme.txt) Z_T → [168](schemes/kk7_r168_zt.scheme.txt) Z_T → [167](schemes/kk7_r167_zt.scheme.txt) Z_T → [166](schemes/kk7_r166_zt.scheme.txt) Z_T → [165](schemes/kk7_r165_z.scheme.txt) Z → [164](schemes/kk7_r164_zt.scheme.txt) Z_T → [163](schemes/kk7_r163_zt.scheme.txt) Z_T → [162](schemes/kk7_r162_zt.scheme.txt) Z_T → [138](schemes/kk7_r138_zt.scheme.txt) Z_T → [137](schemes/kk7_r137_zt.scheme.txt) Z_T → [136](schemes/kk7_r136_q.scheme.txt) Z[1/3] → [135](schemes/kk7_r135_z.scheme.txt) Z → [135](schemes/kk7_r135_zt.scheme.txt) Z_T |
| 8 | 392 | [216](schemes/kk8_r216_zt.scheme.txt) Z_T | 2385 | — | [286](schemes/kk8_r286_z.scheme.txt) Z → [280](schemes/kk8_r280_q.scheme.txt) Z[1/2] → [270](schemes/kk8_r270_zt.scheme.txt) Z_T → [250](schemes/kk8_r250_zt.scheme.txt) Z_T → [239](schemes/kk8_r239_zt.scheme.txt) Z_T → [238](schemes/kk8_r238_zt.scheme.txt) Z_T → [234](schemes/kk8_r234_zt.scheme.txt) Z_T → [230](schemes/kk8_r230_zt.scheme.txt) Z_T → [229](schemes/kk8_r229_q.scheme.txt) Q → [228](schemes/kk8_r228_zt.scheme.txt) Z_T → [227](schemes/kk8_r227_zt.scheme.txt) Z_T → [219](schemes/kk8_r219_q.scheme.txt) Q → [217](schemes/kk8_r217_q.scheme.txt) Q → [216](schemes/kk8_r216_q.scheme.txt) Q → [216](schemes/kk8_r216_z.scheme.txt) Z → [216](schemes/kk8_r216_zt.scheme.txt) Z_T |
| 9 | 576 | [303](schemes/kk9_r303_zt.scheme.txt) Z_T | 3479 | — | [403](schemes/kk9_r403_15c4dbec8aa27ad9_zt.scheme.txt) Z_T → [398](schemes/kk9_r398_zt.scheme.txt) Z_T → [383](schemes/kk9_r383_zt.scheme.txt) Z_T → [347](schemes/kk9_r347_q.scheme.txt) Z[1/2] → [368](schemes/kk9_r368_zt.scheme.txt) Z_T → [341](schemes/kk9_r341_q.scheme.txt) Q → [304](schemes/kk9_r304_z.scheme.txt) Z → [304](schemes/kk9_r304_zt.scheme.txt) Z_T → [303](schemes/kk9_r303_zt.scheme.txt) Z_T |
| 10 | 810 | [409](schemes/kk10_r409_zt.scheme.txt) Z_T | 5307 | — | [628](schemes/kk10_r628_3c08240af092dc4f_zt.scheme.txt) Z_T → [626](schemes/kk10_r626_zt.scheme.txt) Z_T → [464](schemes/kk10_r464_q.scheme.txt) Z[1/2] → [560](schemes/kk10_r560_zt.scheme.txt) Z_T → [458](schemes/kk10_r458_q.scheme.txt) Q → [411](schemes/kk10_r411_z.scheme.txt) Z → [411](schemes/kk10_r411_zt.scheme.txt) Z_T → [410](schemes/kk10_r410_zt.scheme.txt) Z_T → [409](schemes/kk10_r409_zt.scheme.txt) Z_T |

### kw

Skew-symmetric × Skew-off-diag (additional ATS family)

| Size | Naive | Best | Nonzeros | ISSAC ’26 | Progression |
| ---: | ---: | --- | ---: | ---: | --- |
| 5 | 100 | [53](schemes/kw5_r53_z.scheme.txt) Z | 733 | — | [59](schemes/kw5_r59_ats08182e02d9e1107d32a8d603_zt.scheme.txt) Z_T → [55](schemes/kw5_r55_ats93b43e57143ce7a81d13f722_zt.scheme.txt) Z_T → [54](schemes/kw5_r54_z.scheme.txt) Z → [53](schemes/kw5_r53_q.scheme.txt) Z[1/3] → [53](schemes/kw5_r53_z.scheme.txt) Z |

## Latest additions to the progression

| UTC | Product | Length | Nonzeros | Origin |
| --- | --- | --- | ---: | --- |
| 2026-12-29T17:25:00Z | kt4 | [15](../rank-bounds/kt4_r15_flip_z.scheme.txt) Z | 102 | Machina Visualis |
| 2026-12-29T16:55:00Z | wg3 | [18](../rank-bounds/wg3_r18_trace_zt.scheme.txt) Z_T | 90 | Machina Visualis |
| 2026-12-29T16:55:00Z | sg3 | [18](../rank-bounds/sg3_r18_trace_zt.scheme.txt) Z_T | 90 | Machina Visualis |
| 2026-12-28T22:37:29Z | sk9 | [306](schemes/sk9_r306_ats8f73649e6587b17159db2842_zt.scheme.txt) Z_T | 3816 | [114095a2c](https://github.com/hipotures/rad/commit/114095a2c) |
| 2026-12-28T22:06:58Z | sk10 | [416](schemes/sk10_r416_ats4849305a6f7cc60be489b303_zt.scheme.txt) Z_T | 5145 | [00cbbf18b](https://github.com/hipotures/rad/commit/00cbbf18b) |
| 2026-12-28T19:31:12Z | sk10 | [418](schemes/sk10_r418_zt.scheme.txt) Z_T | 5413 | [c8e99659d](https://github.com/hipotures/rad/commit/c8e99659d) |
| 2026-12-28T19:31:12Z | sk9 | [310](schemes/sk9_r310_zt.scheme.txt) Z_T | 3854 | [c8e99659d](https://github.com/hipotures/rad/commit/c8e99659d) |
| 2026-12-28T17:58:21Z | uk10 | [355](schemes/uk10_r355_zt.scheme.txt) Z_T | 2565 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-28T17:58:21Z | uk9 | [262](schemes/uk9_r262_zt.scheme.txt) Z_T | 1932 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-28T17:58:21Z | uk8 | [188](schemes/uk8_r188_zt.scheme.txt) Z_T | 1178 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-28T17:58:21Z | sk8 | [216](schemes/sk8_r216_zt.scheme.txt) Z_T | 3892 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-28T17:58:21Z | sk7 | [147](schemes/sk7_r147_zt.scheme.txt) Z_T | 2331 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-28T17:58:21Z | sk6 | [91](schemes/sk6_r91_zt.scheme.txt) Z_T | 1216 | [3a5161488](https://github.com/hipotures/rad/commit/3a5161488) |
| 2026-12-22T08:39:59Z | ww10 | [428](schemes/ww10_r428_zt.scheme.txt) Z_T | 5939 | [b4d11d923](https://github.com/hipotures/rad/commit/b4d11d923) |
| 2026-12-22T08:39:59Z | st9 | [195](schemes/st9_r195_zt.scheme.txt) Z_T | 1902 | [b4d11d923](https://github.com/hipotures/rad/commit/b4d11d923) |
| 2026-12-22T08:39:59Z | ss10 | [428](schemes/ss10_r428_zt.scheme.txt) Z_T | 5583 | [b4d11d923](https://github.com/hipotures/rad/commit/b4d11d923) |
| 2026-12-22T08:39:59Z | ss9 | [319](schemes/ss9_r319_zt.scheme.txt) Z_T | 4290 | [b4d11d923](https://github.com/hipotures/rad/commit/b4d11d923) |
| 2026-12-22T08:39:59Z | kk10 | [409](schemes/kk10_r409_zt.scheme.txt) Z_T | 5307 | [b4d11d923](https://github.com/hipotures/rad/commit/b4d11d923) |
| 2026-12-22T07:33:21Z | st8 | [147](schemes/st8_r147_zt.scheme.txt) Z_T | 1309 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T07:33:21Z | ss10 | [428](schemes/ss10_r428_q.scheme.txt) Q | 5612 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T07:33:21Z | ss10 | [429](schemes/ss10_r429_zt.scheme.txt) Z_T | 5267 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T07:33:21Z | ss8 | [231](schemes/ss8_r231_zt.scheme.txt) Z_T | 2736 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T07:33:21Z | ss7 | [160](schemes/ss7_r160_zt.scheme.txt) Z_T | 1833 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T07:33:21Z | kk8 | [216](schemes/kk8_r216_zt.scheme.txt) Z_T | 2385 | [2b70158c0](https://github.com/hipotures/rad/commit/2b70158c0) |
| 2026-12-22T05:08:28Z | ss9 | [319](schemes/ss9_r319_q.scheme.txt) Q | 4241 | [875eb0809](https://github.com/hipotures/rad/commit/875eb0809) |
| 2026-12-22T05:08:28Z | ss9 | [320](schemes/ss9_r320_zt.scheme.txt) Z_T | 3900 | [875eb0809](https://github.com/hipotures/rad/commit/875eb0809) |
| 2026-12-22T05:08:28Z | kk10 | [410](schemes/kk10_r410_zt.scheme.txt) Z_T | 5012 | [875eb0809](https://github.com/hipotures/rad/commit/875eb0809) |
| 2026-12-22T03:43:32Z | uk8 | [185](schemes/uk8_r185_d3_q.scheme.txt) Z[1/3] | 2486 | [a8cfdf03e](https://github.com/hipotures/rad/commit/a8cfdf03e) |
| 2026-12-22T03:43:32Z | st10 | [263](schemes/st10_r263_zt.scheme.txt) Z_T | 2813 | [a8cfdf03e](https://github.com/hipotures/rad/commit/a8cfdf03e) |
| 2026-12-22T03:43:32Z | st9 | [199](schemes/st9_r199_zt.scheme.txt) Z_T | 1970 | [a8cfdf03e](https://github.com/hipotures/rad/commit/a8cfdf03e) |
| 2026-12-22T03:43:32Z | kk9 | [303](schemes/kk9_r303_zt.scheme.txt) Z_T | 3479 | [a8cfdf03e](https://github.com/hipotures/rad/commit/a8cfdf03e) |
| 2026-12-22T03:21:14Z | uw10 | [365](schemes/uw10_r365_zt.scheme.txt) Z_T | 2565 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:21:14Z | uw9 | [271](schemes/uw9_r271_zt.scheme.txt) Z_T | 1947 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:21:14Z | us10 | [365](schemes/us10_r365_zt.scheme.txt) Z_T | 2565 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:21:14Z | us9 | [271](schemes/us9_r271_zt.scheme.txt) Z_T | 1947 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:21:14Z | uk10 | [355](schemes/uk10_r355_z.scheme.txt) Z | 3949 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:21:14Z | uk9 | [262](schemes/uk9_r262_z.scheme.txt) Z | 2840 | [05d0b334a](https://github.com/hipotures/rad/commit/05d0b334a) |
| 2026-12-22T03:19:29Z | ug9 | [325](schemes/ug9_r325_zt.scheme.txt) Z_T | 3830 | [f5994f43a](https://github.com/hipotures/rad/commit/f5994f43a) |
| 2026-12-22T03:19:29Z | gt9 | [325](schemes/gt9_r325_zt.scheme.txt) Z_T | 3830 | [f5994f43a](https://github.com/hipotures/rad/commit/f5994f43a) |
| 2026-12-22T03:13:59Z | ww10 | [429](schemes/ww10_r429_q.scheme.txt) Z[1/2] | 5322 | [e07f5d6a6](https://github.com/hipotures/rad/commit/e07f5d6a6) |
