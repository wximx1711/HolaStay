"""Offline lookup for the curated HolaStay UI UX Pro Max datasets."""
import argparse
import json
from core import search, search_stack

STACKS = ("react", "html-tailwind")
DOMAINS = ("ux", "web", "react", "landing", "product", "gsap")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--domain", choices=DOMAINS, default="ux")
    group.add_argument("--stack", choices=STACKS)
    parser.add_argument("-n", type=int, choices=range(1, 11), default=3)
    args = parser.parse_args()
    result = (search_stack(args.query, args.stack, args.n) if args.stack
              else search(args.query, args.domain, args.n))
    if "error" in result:
        parser.error(result["error"])
    print(json.dumps(result["results"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
