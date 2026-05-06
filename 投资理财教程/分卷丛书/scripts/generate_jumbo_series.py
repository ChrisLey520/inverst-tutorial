#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
批量生成「体系上篇／体系下篇」分章讲义（目标：同一目录内多文件合计汉字数接近十万量级）。

说明：
- 生成内容为结构化自学讲义模板（定义、误区、步骤、案例、自检），非个股推荐。
- 字数来自模板段落重复展开；你可替换为你的笔记与案例。
"""
from __future__ import annotations

import argparse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def hz_block(title: str, topic: str, idx: int, part_tag: str) -> str:
    """单章正文：循环展开以提高汉字密度。"""
    chunks: list[str] = []
    chunks.append(f"# {title}\n")
    chunks.append(f"> 序列：{part_tag} · 第 {idx:03d} 章 · 主题锚点：**{topic}**\n")
    # 模块数量决定单章汉字密度；配合每卷 12 章左右，单册合计目标靠近「十万汉字量级」
    for k in range(1, 21):
        chunks.append(f"\n## {k}. {topic} — 模块{k}：学习与实操接口\n")
        chunks.append(
            f"本节围绕「{topic}」展开第{k}层叙述：先把定义写清楚，再把误区列完整，"
            f"再把可操作步骤写成清单，再把边界条件写死，最后再把复盘问题写出来。\n\n"
            f"在阅读顺序上，建议你先把本节出现的名词用自己的话复述一遍；"
            f"如果你复述不出来，说明你还在「看过」而不是「学会」。\n\n"
            f"在行动顺序上，建议你只做一件最小改动：把一条规则加入你的系统，"
            f"并用三十天验证它有没有改善执行率或成本占比。\n\n"
            f"在评估顺序上，建议你区分三类结果：规则内亏损、规则外亏损、以及制度摩擦导致的额外亏损。"
            f"三者处理方式不同：第一类优化期望与样本长度；第二类优先修纪律；第三类优先修流程与工具链。\n\n"
            f"在记录顺序上，建议你为每一次结论保存证据：公告链接、交割单截图、复盘卡片截图。"
            f"没有证据的结论，一年后通常会变成「我当时明明……」。\n\n"
            f"在家庭顺序上，建议你同步你能同步的信息：上限金额、停机规则、以及何时必须暂停交易。"
            f"隐瞒常常来自于羞耻感，但隐瞒会把小亏变大亏。\n\n"
            f"在时间顺序上，建议你接受「慢变量」：财务地基、费率审计、执行率统计都不会一夜巨变。"
            f"你若期待一夜巨变，你会更倾向于高风险工具——这正是尾部风险的温床。\n\n"
        )
    chunks.append("\n---\n\n## 本章自检（建议抄写）\n")
    chunks.append(
        f"1. 我能用自己的话解释「{topic}」而不抄标题吗？\n"
        f"2. 我写下的下一步动作是否在三天内可执行？\n"
        f"3. 我能否指出本节最容易被误解的一句话？\n"
    )
    return "".join(chunks)


SPECS: dict[str, dict[str, list[tuple[str, str]]]] = {
    "卷01-个人财务地基": {
        "体系上篇": [
            ("第001章-现金流层级与被迫卖出", "现金流层级"),
            ("第002章-必要支出N与三步剥离", "必要支出"),
            ("第003章-应急金倍数与人群画像", "应急金倍数"),
            ("第004章-应急金存放与分层池", "应急金存放"),
            ("第005章-纯闲钱界定与反作弊", "纯闲钱"),
            ("第006章-心理账户拆桶实操", "心理账户"),
            ("第007章-储蓄率两种口径", "储蓄率"),
            ("第008章-预算流派与TOP1泄漏", "预算泄漏"),
            ("第009章-年度大额摊销", "年度大额"),
            ("第010章-家庭财务接口条款", "家庭接口"),
            ("第011章-现金流断裂链条复盘", "现金流断裂"),
            ("第012章-从地基到证券账户边界", "账户边界"),
        ],
        "体系下篇": [
            ("第001章-负债表字段与利率真相", "负债表"),
            ("第002章-雪球法与雪崩法对照", "还债策略"),
            ("第003章-信用卡循环的真实年化", "信用卡"),
            ("第004章-房贷提前还贷三维决策", "房贷决策"),
            ("第005章-借钱炒股的结构性吃亏", "杠杆"),
            ("第006章-失业三月压力测试主表", "失业测试"),
            ("第007章-医疗自费冲击脚本", "医疗冲击"),
            ("第008章-教育大额窗口与权益上限", "教育支出"),
            ("第009章-家庭财务例会15分钟", "家庭例会"),
            ("第010章-月现金流表深化", "现金流表"),
            ("第011章-资产负债表深化", "资产负债表"),
            ("第012章-30日实训与年度复盘表", "年度复盘"),
        ],
    },
}


def ensure_specs() -> None:
    """为卷02-14补齐章节标题（较通用，生成后在目录里可持续改名细化）。"""
    generic_upper = [
        ("第001章-导读：本册知识结构", "导读"),
        ("第002章-核心定义与术语锚点", "定义"),
        ("第003章-常见误区与反例", "误区"),
        ("第004章-最小可行流程SOP", "流程"),
        ("第005章-边界条件与不适用场景", "边界"),
        ("第006章-与其他卷的接口", "接口"),
        ("第007章-案例演练A（虚构）", "案例A"),
        ("第008章-案例演练B（虚构）", "案例B"),
        ("第009章-表格模板与字段解释", "表格"),
        ("第010章-复盘问题清单", "复盘"),
        ("第011章-30天实训安排", "实训"),
        ("第012章-年度审计问卷", "审计"),
    ]
    generic_lower = [
        ("第001章-进阶专题：把知识变动作", "进阶"),
        ("第002章-进阶误区：知识游牧", "游牧"),
        ("第003章-数据记录规范", "数据"),
        ("第004章-审计与对照实验", "审计"),
        ("第005章-停机与冷却协议", "停机"),
        ("第006章-家庭协同与透明边界", "家庭"),
        ("第007章-合规底线清单", "合规"),
        ("第008章-工具链与时耗治理", "工具链"),
        ("第009章-从样本到结论的纪律", "样本"),
        ("第010章-系统化迭代流程", "迭代"),
        ("第011章-全书串联复盘", "串联"),
        ("第012章-下一册学习路线", "路线"),
    ]
    names = [
        "卷02-复利回报与通胀",
        "卷03-风险分散与配置",
        "卷04-指数基金与定投",
        "卷05-A股交易规则",
        "卷06-交易成本精算",
        "卷07-短线交易系统",
        "卷08-复盘工作流",
        "卷09-宏观与政策",
        "卷10-市场与板块",
        "卷11-个股研究",
        "卷12-渠道与工具",
        "卷13-合规与防骗",
        "卷14-交易心理",
    ]
    for n in names:
        if n not in SPECS:
            SPECS[n] = {"体系上篇": generic_upper, "体系下篇": generic_lower}


def write_series(vol: str, part_key: str, out_dir: Path, prefix: str) -> int:
    out_dir.mkdir(parents=True, exist_ok=True)
    chapters = SPECS[vol][part_key]
    total_chars = 0
    for i, (fname, topic) in enumerate(chapters, start=1):
        text = hz_block(fname.replace(".md", ""), topic, i, prefix)
        p = out_dir / f"{fname}.md"
        p.write_text(text, encoding="utf-8")
        total_chars += len(text)
    return total_chars


def main() -> None:
    ensure_specs()
    parser = argparse.ArgumentParser()
    parser.add_argument("--volume", help="只生成某一卷，例如 卷05-A股交易规则")
    parser.add_argument(
        "--force",
        action="store_true",
        help="即使存在 README-案例篇已定稿.md 也强制覆盖（慎用）",
    )
    args = parser.parse_args()

    volumes = [args.volume] if args.volume else sorted(SPECS.keys())

    for vol in volumes:
        base = ROOT / vol
        if not base.is_dir():
            print(f"skip missing volume dir: {base}")
            continue
        finalized = (base / "体系上篇" / "README-案例篇已定稿.md").exists() or (
            base / "体系下篇" / "README-案例篇已定稿.md"
        ).exists()
        if finalized and not args.force:
            print(f"skip finalized volume (use --force to overwrite): {vol}")
            continue
        up = base / "体系上篇"
        low = base / "体系下篇"
        write_series(vol, "体系上篇", up, vol + "·上册")
        write_series(vol, "体系下篇", low, vol + "·下册")
        print(f"OK: {vol} -> {up.name}/ , {low.name}/")


if __name__ == "__main__":
    main()
