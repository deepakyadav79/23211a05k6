import heapq
import json
from dataclasses import dataclass, asdict
from datetime import datetime, timezone
import math
import itertools


@dataclass
class Notification:
    ID: str
    Type: str
    Message: str
    Timestamp: str

    def parsed_ts(self) -> datetime:
        # Support timestamps like '2026-04-22 17:51:30' or ISO formats
        s = self.Timestamp
        try:
            return datetime.fromisoformat(s)
        except Exception:
            pass
        for f in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%dT%H:%M:%S"):
            try:
                return datetime.strptime(s, f)
            except Exception:
                continue
        return datetime.now(timezone.utc)


class TopNNotifications:
    def __init__(self, n=10):
        self.n = n
        self.heap = []  # min-heap of (score, counter, notification)
        self.counter = itertools.count()

    def score_notification(self, notif: Notification, now: datetime = None) -> float:
        # Weight by type and recency decay.
        type_weights = {"Placement": 3.0, "Result": 2.0, "Event": 1.0}
        w = type_weights.get(notif.Type, 1.0)
        ts = notif.parsed_ts()
        if now is None:
            now = datetime.now()
        elapsed = (now - ts).total_seconds()
        if elapsed < 0:
            elapsed = 0
        half_life_seconds = 6 * 3600
        lam = math.log(2) / half_life_seconds
        recency = math.exp(-lam * elapsed)
        score = w * (1.0 + recency)
        return score

    def add(self, notif: Notification):
        score = self.score_notification(notif)
        cnt = next(self.counter)
        entry = (score, cnt, notif)
        if len(self.heap) < self.n:
            heapq.heappush(self.heap, entry)
        else:
            if score > self.heap[0][0]:
                heapq.heapreplace(self.heap, entry)

    def topk(self):
        items = sorted(self.heap, key=lambda e: (-e[0], e[1]))
        return [(e[0], asdict(e[2])) for e in items]


def load_sample(path="sample_notifications.json"):
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    notifs = [Notification(**n) for n in data.get("notifications", [])]
    return notifs


def main():
    notifs = load_sample()
    topn = TopNNotifications(n=10)
    for n in notifs:
        topn.add(n)
    top = topn.topk()
    print("Top {} notifications (score, notification):".format(len(top)))
    out = {"top_notifications": []}
    for score, n in top:
        print(f"score={score:.6f} id={n['ID']} type={n['Type']} ts={n['Timestamp']} msg={n['Message']}")
        n_with_score = n.copy()
        n_with_score["score"] = score
        out["top_notifications"].append(n_with_score)
    with open("top10_output.json", "w", encoding="utf-8") as f:
        json.dump(out, f, indent=2)


def simulate_stream():
    # Demonstrate online updates: start with sample set, then receive new items
    notifs = load_sample()
    topn = TopNNotifications(n=5)
    print("\n[Stream demo] Initial load (n=5):")
    for n in notifs[:5]:
        topn.add(n)
    for score, n in topn.topk():
        print(f"score={score:.6f} id={n['ID']} type={n['Type']} msg={n['Message']}")

    incoming = notifs[5:10]
    for i, inc in enumerate(incoming, start=1):
        print(f"\nIncoming #{i}: id={inc.ID} type={inc.Type} msg={inc.Message}")
        topn.add(inc)
        print("Top after incoming:")
        for score, n in topn.topk():
            print(f"score={score:.6f} id={n['ID']} type={n['Type']} msg={n['Message']}")


if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "--stream":
        simulate_stream()
    else:
        main()


if __name__ == "__main__":
    main()
