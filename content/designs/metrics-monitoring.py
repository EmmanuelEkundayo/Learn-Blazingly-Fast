"""
Metrics Monitoring
level: medium
group: Data & compute
tags: prometheus, datadog, grafana, time-series, alerting
lessons: system-design-monitoring, pubsub-pattern, database-indexing
related: ad-click-counter, notification-system, job-scheduler
task: Collect numbers from thousands of servers every ten seconds, draw them as charts, and wake someone up when something is really wrong.
idea: A metric is a name with a long row of (time, value) pairs. Neighbours are almost equal, so store only differences, and replace old points by averages.
eli5: A nurse writes down your temperature every hour. After a week, one number per day is enough, and the doctor is only called if the fever stays.
time: Alarm after 1 to 2 min
space: 1.7 TB a year
must: Collect, store and draw | Rules that raise an alarm | Look back a year
should: Works when everything else is broken | One lost value doesn't matter | Queries over a month in under a second
math: Values | 10,000 servers × 100 metrics ÷ 10 seconds | 100 k/s
math: Raw | 100 k/s × 86,400 seconds × 16 bytes | ≈ 138 GB a day
math: Compressed | 100 k/s × 86,400 seconds × 1.5 bytes | ≈ 13 GB a day
math: After a week as 1-minute averages | 100 k/s ÷ 6 × 86,400 × 365 × 3.3 bytes | ≈ 1.7 TB a year
api: GET /metrics (on each server) | The current values, collected every 10 seconds
api: query(name, labels, from, to, step) | One value per step, for charts
api: rule: errors > 5 % for 2 minutes → team A | When to raise the alarm
store: blocks | series, two hours of (time, value) | Written once and compressed, never changed
store: index | label → series | Finds "all servers in Berlin" quickly
deep: Fetch or send | If the system fetches the values itself, it notices at once when a server no longer answers. Short jobs that end before they are asked send their values instead.
deep: 1.5 bytes instead of 16 | Times come every 10 seconds, so the difference of the differences is almost always 0. Values hardly change, so only the bits that differ are stored.
deep: Too many series | Each new combination of labels is a series of its own. Somebody adds the user id as a label, and 100 series become 100 million. Limit the number per metric.
deep: Alarms people take seriously | A single peak is no reason to wake anyone. The rule must be true for a few minutes. Combine alarms with the same cause, and repeat them only after a while.
choice: Database | Time series store | SQL table | A tenth of the space, and made for reading ranges of time
choice: Collecting | Fetching | Sending | A missing answer is a signal too
choice: Old data | Averages and maxima | Everything forever | Nobody needs ten-second values from last year. Keep the maximum too, or peaks disappear
ask: Who watches the monitoring? | A second, very simple one in another place. And an alarm that always fires: if it stops, something is broken.
ask: How do you draw a year in one chart? | The screen has about 1,000 points. So read hourly averages rather than all values.
ask: How do you work out the 99th percentile for 1,000 servers? | Not as an average of percentiles, which is wrong. Collect counts in ranges (histograms), add them up and read it from there.
spot: Numbers over time | Writing all the time, reading rarely | New values matter more than old ones
trap: User ids as labels | Averages of percentiles | An alarm for every small peak
hint: The alarm needs the whole time without a good value. When must the count start again? | Remember since when the value has been too high. Compare that with now.
prompt: Raise an alarm only if it lasts. Fill in the blanks so every test passes.
node: server:Servers@0,1
node: download:Collector@1.3,1
node: database:Time series@2.6,1
node: chart-line:Charts@3.9,0
node: siren:Alarm rules@3.9,2
node: bell:On call@3.9,3.2
step: 1>0=values? 0~1=cpu_41,_errors_0 1>2=append +2 :: Every ten seconds the collector asks each server for its numbers.
step: 2=41,_+0,_+1,_+0 *2 :: Only the small differences are stored: 1.5 bytes per value instead of 16.
step: 3>2=last_hour 2~3=60_points +3 :: A chart asks for one point per minute, not for every single value.
step: 1>0=values? 0~1=errors_9_% 1>2 2>4=too_high ?4 :: Errors are rising. The rule notices but doesn't wake anyone yet. It could be a single peak.
step: 2>4=still! -4 4>5=wake_up! *5 :: It is still too high after two minutes. Now somebody gets a call.
step: 1!0=no_answer -0 1>2=down 2>4 :: One server doesn't answer at all. That is a message too.
"""
class AlarmRule:
    def __init__(self, limit, seconds):
        self.limit, self.seconds = limit, seconds
        self.since, self.ringing = None, False

    def value(self, now, x):
        """True exactly when the alarm should be sent."""
        if x <= self.limit:
            self.since, self.ringing = None, False  #_ None, False
            return False
        if self.since is None:
            self.since = now  #_ now
        if now - self.since >= self.seconds and not self.ringing:  #_ now - self.since >= self.seconds
            self.ringing = True
            return True
        return False
# test: r = AlarmRule(5, 120); [r.value(t, 9) for t in (0, 60, 120, 180)] == [False, False, True, False]
# test: r = AlarmRule(5, 120); [r.value(0, 9), r.value(60, 1), r.value(120, 9), r.value(180, 9)] == [False] * 4
# test: r = AlarmRule(5, 60); [r.value(t, x) for t, x in [(0, 9), (60, 9), (70, 1), (80, 9), (140, 9)]] == [False, True, False, False, True]
