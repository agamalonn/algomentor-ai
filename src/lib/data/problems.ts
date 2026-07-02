import type { Difficulty, ProblemExample, StarterCode } from "@/lib/types";

/**
 * The AlgoMentor AI problem bank.
 *
 * All problems are original: statements, framing, names, and examples were
 * written for this project. They intentionally exercise classic interview
 * patterns (that's the point of practice), but none of them copy an existing
 * platform's problem text.
 */
export interface ProblemSeed {
  slug: string;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  statement: string;
  examples: ProblemExample[];
  constraints: string;
  starter_code: StarterCode;
  expected_approach: string;
  expected_time_complexity: string;
  expected_space_complexity: string;
  common_mistakes: string[];
  follow_up_questions: string[];
}

export const PROBLEMS: ProblemSeed[] = [
  {
    slug: "first-repeated-badge",
    title: "First Repeated Badge",
    difficulty: "Easy",
    tags: ["Arrays", "HashMap"],
    statement: `The security desk at a research campus logs every badge scan at the main entrance in order. Sometimes an employee walks out and scans back in, so the same badge ID can appear more than once.

Given an array \`scans\` of positive integers representing badge IDs in the order they were scanned, return the ID of the first badge that is scanned a second time — that is, while reading left to right, the first ID whose second occurrence appears earliest.

If no badge is ever scanned twice, return -1.`,
    examples: [
      {
        input: "scans = [3, 1, 4, 1, 5]",
        output: "1",
        explanation: "Badge 1 is the first ID to be seen a second time (at index 3).",
      },
      {
        input: "scans = [2, 7, 9]",
        output: "-1",
        explanation: "Every badge appears exactly once.",
      },
      {
        input: "scans = [6, 4, 4, 6]",
        output: "4",
        explanation:
          "Badge 4 repeats at index 2, before badge 6 repeats at index 3, so the answer is 4.",
      },
    ],
    constraints: `1 <= scans.length <= 10^5
1 <= scans[i] <= 10^9
Return -1 if no ID appears twice`,
    starter_code: {
      python: `def first_repeated_badge(scans: list[int]) -> int:
    # Return the first badge ID whose second occurrence appears earliest.
    pass
`,
      javascript: `/**
 * @param {number[]} scans
 * @return {number}
 */
function firstRepeatedBadge(scans) {
  // Return the first badge ID whose second occurrence appears earliest.
}
`,
    },
    expected_approach:
      "Scan left to right while storing IDs already seen in a hash set. The first ID that is already in the set when encountered is the answer. Return -1 if the scan finishes with no repeat. One pass, constant work per element.",
    expected_time_complexity: "O(n)",
    expected_space_complexity: "O(n)",
    common_mistakes: [
      "Using nested loops to compare every pair, giving O(n²) on inputs up to 10^5.",
      "Returning the ID whose FIRST occurrence is earliest instead of the one whose SECOND occurrence is earliest (e.g. answering 6 instead of 4 for [6,4,4,6]).",
      "Counting all occurrences first with a full pass, which finds duplicates but loses the ordering of second occurrences.",
      "Forgetting the -1 case when all IDs are unique.",
    ],
    follow_up_questions: [
      "If badge IDs were guaranteed to be in the range 1..n where n is the array length, could you solve it with O(1) extra space by mutating the array?",
      "How would you handle an unbounded stream of scans where you must report the first repeat the moment it happens?",
    ],
  },
  {
    slug: "the-mirror-gate",
    title: "The Mirror Gate",
    difficulty: "Easy",
    tags: ["Strings", "Two Pointers"],
    statement: `An old observatory has a vault protected by a "mirror gate". The gate opens only if the inscription carved above it is a mirror phrase: a string that reads the same forwards and backwards when you consider only its letters and digits and ignore letter casing.

Given the inscription as a string \`inscription\`, return \`true\` if it is a mirror phrase and \`false\` otherwise.

Note that an inscription containing no letters or digits at all (for example, only spaces and punctuation) is considered a mirror phrase.`,
    examples: [
      {
        input: 'inscription = "Step on no pets!"',
        output: "true",
        explanation: 'Keeping only letters/digits and lowercasing gives "steponnopets", which is symmetric.',
      },
      {
        input: 'inscription = "Open sesame"',
        output: "false",
        explanation: '"opensesame" is not the same reversed.',
      },
      {
        input: 'inscription = "?!, ,!?"',
        output: "true",
        explanation: "There are no letters or digits, so the gate opens.",
      },
    ],
    constraints: `0 <= inscription.length <= 2 * 10^5
inscription consists of printable ASCII characters`,
    starter_code: {
      python: `def is_mirror_phrase(inscription: str) -> bool:
    # Consider only letters and digits, ignore case.
    pass
`,
      javascript: `/**
 * @param {string} inscription
 * @return {boolean}
 */
function isMirrorPhrase(inscription) {
  // Consider only letters and digits, ignore case.
}
`,
    },
    expected_approach:
      "Two pointers from both ends. Advance the left pointer past non-alphanumeric characters, retreat the right pointer likewise, then compare the two characters case-insensitively. Any mismatch returns false; pointers crossing returns true. Avoids building a filtered copy, so O(1) extra space.",
    expected_time_complexity: "O(n)",
    expected_space_complexity: "O(1)",
    common_mistakes: [
      "Building a cleaned, reversed copy of the string — correct, but O(n) extra space and misses the follow-up discussion.",
      "Forgetting to lowercase before comparing ('S' vs 's').",
      "Treating digits as characters to skip — digits count as part of the phrase.",
      "Infinite loops or index errors when the string is all punctuation because pointer bounds aren't rechecked inside the skip loops.",
    ],
    follow_up_questions: [
      "How would you adapt your solution if you were allowed to delete at most one character to make the inscription a mirror phrase?",
      "Could you handle Unicode letters correctly? What changes?",
    ],
  },
  {
    slug: "deploy-log-rollback",
    title: "Deploy Log Rollback",
    difficulty: "Easy",
    tags: ["Stack"],
    statement: `A deployment system records build sizes on an internal stack as a release train moves along. You are given a list of commands, each one of:

- \`"PUSH x"\` — push the integer x onto the stack.
- \`"POP"\` — remove the top value (the input guarantees the stack is non-empty when this runs).
- \`"DOUBLE"\` — push a new value equal to twice the current top (stack is guaranteed non-empty).
- \`"SUM"\` — pop the top two values and push their sum (stack is guaranteed to hold at least two values).

Process every command in order and return the sum of all values remaining on the stack. If the stack ends empty, return 0.`,
    examples: [
      {
        input: 'commands = ["PUSH 3", "PUSH 5", "SUM", "DOUBLE"]',
        output: "24",
        explanation: "Stack evolves: [3] → [3,5] → [8] → [8,16]. Total = 24.",
      },
      {
        input: 'commands = ["PUSH 10", "POP"]',
        output: "0",
        explanation: "The stack ends empty.",
      },
      {
        input: 'commands = ["PUSH 2", "DOUBLE", "DOUBLE", "SUM"]',
        output: "14",
        explanation: "[2] → [2,4] → [2,4,8] → SUM pops 8 and 4 and pushes 12, leaving [2,12]. Total = 14.",
      },
    ],
    constraints: `1 <= commands.length <= 10^5
-10^4 <= x <= 10^4
All commands are valid when executed (no underflow)`,
    starter_code: {
      python: `def final_stack_sum(commands: list[str]) -> int:
    # Process the commands and return the sum of the remaining stack.
    pass
`,
      javascript: `/**
 * @param {string[]} commands
 * @return {number}
 */
function finalStackSum(commands) {
  // Process the commands and return the sum of the remaining stack.
}
`,
    },
    expected_approach:
      "Simulate with an array used as a stack. Parse each command, apply the operation with push/pop from the end, then sum the remainder. Each command is O(1), so the whole run is linear.",
    expected_time_complexity: "O(n)",
    expected_space_complexity: "O(n)",
    common_mistakes: [
      "Using shift/unshift or inserting at index 0, turning each operation into O(n).",
      "For SUM, popping in the wrong order matters for other variants — here addition is commutative, but candidates often assume it always is; a good candidate mentions this.",
      "Parsing 'PUSH x' with a fragile split that breaks on negative numbers.",
      "Recomputing the stack sum after every command instead of once at the end (or maintaining a running total incorrectly after POP).",
    ],
    follow_up_questions: [
      "Add an \"UNDO\" command that reverts the most recent mutating command. What state do you need to keep?",
      "Could you maintain the final sum in O(1) per command instead of summing at the end?",
    ],
  },
  {
    slug: "stable-sensor-streak",
    title: "Stable Sensor Streak",
    difficulty: "Medium",
    tags: ["Sliding Window", "HashMap"],
    statement: `A weather station samples a sensor once per minute and stores the readings in an array. Analysts call a contiguous run of minutes stable if it contains at most \`k\` distinct reading values — the sensor is allowed to oscillate between a few values, but not drift across many.

Given an integer array \`readings\` and an integer \`k\`, return the length of the longest stable run.`,
    examples: [
      {
        input: "readings = [4, 4, 2, 4, 3, 3, 1], k = 2",
        output: "4",
        explanation: "The run [4, 4, 2, 4] uses only the values {4, 2} and has length 4. No longer run stays within 2 distinct values.",
      },
      {
        input: "readings = [7, 7, 7], k = 1",
        output: "3",
        explanation: "The whole array uses a single value.",
      },
      {
        input: "readings = [1, 2, 3, 4], k = 3",
        output: "3",
        explanation: "Either [1, 2, 3] or [2, 3, 4].",
      },
    ],
    constraints: `1 <= readings.length <= 10^5
-10^9 <= readings[i] <= 10^9
1 <= k <= 10`,
    starter_code: {
      python: `def longest_stable_streak(readings: list[int], k: int) -> int:
    # Longest contiguous run containing at most k distinct values.
    pass
`,
      javascript: `/**
 * @param {number[]} readings
 * @param {number} k
 * @return {number}
 */
function longestStableStreak(readings, k) {
  // Longest contiguous run containing at most k distinct values.
}
`,
    },
    expected_approach:
      "Classic sliding window with a count map. Extend the right edge one reading at a time, incrementing its count. While the map holds more than k distinct keys, shrink from the left, decrementing counts and deleting keys that reach zero. Track the max window length after each extension.",
    expected_time_complexity: "O(n)",
    expected_space_complexity: "O(k)",
    common_mistakes: [
      "Resetting the window entirely when a (k+1)-th distinct value appears instead of shrinking incrementally, which breaks correctness or degrades to O(n²).",
      "Forgetting to delete a key when its count reaches zero, so the distinct count is overstated and windows shrink too much.",
      "Checking `map.size > k` before incrementing the new value's count, leading to off-by-one windows.",
      "Trying all subarrays with a set per start index — O(n²) and too slow at 10^5.",
    ],
    follow_up_questions: [
      "How would you return the run itself (start and end indices), not just its length?",
      "What changes if you need exactly k distinct values instead of at most k?",
      "Could you support streaming input where old readings expire after a time window?",
    ],
  },
  {
    slug: "cargo-hold-pairing",
    title: "Cargo Hold Pairing",
    difficulty: "Medium",
    tags: ["Two Pointers", "Arrays"],
    statement: `A supply ship ferries crates to an orbital station using identical transport pods. Each pod can carry at most two crates, and the combined mass of the crates in one pod must not exceed \`limit\`. Every crate individually weighs at most \`limit\`, so every crate can be shipped.

Given an array \`weights\` where \`weights[i]\` is the mass of the i-th crate, return the minimum number of pods needed to ship every crate.`,
    examples: [
      {
        input: "weights = [3, 2, 2, 1], limit = 3",
        output: "3",
        explanation: "Pods: (1, 2), (2), (3). No pairing does better than 3 pods.",
      },
      {
        input: "weights = [3, 5, 3, 4], limit = 5",
        output: "4",
        explanation: "No two crates fit together under the limit, so each crate ships alone.",
      },
      {
        input: "weights = [1, 2], limit = 3",
        output: "1",
        explanation: "Both crates share one pod.",
      },
    ],
    constraints: `1 <= weights.length <= 5 * 10^4
1 <= weights[i] <= limit <= 3 * 10^4`,
    starter_code: {
      python: `def min_transport_pods(weights: list[int], limit: int) -> int:
    # Each pod carries at most two crates with total mass <= limit.
    pass
`,
      javascript: `/**
 * @param {number[]} weights
 * @param {number} limit
 * @return {number}
 */
function minTransportPods(weights, limit) {
  // Each pod carries at most two crates with total mass <= limit.
}
`,
    },
    expected_approach:
      "Sort the weights, then use two pointers at the lightest and heaviest crates. If the pair fits under the limit, ship both and move both pointers; otherwise the heaviest crate ships alone and only the right pointer moves. Each iteration uses one pod. The greedy exchange argument shows pairing the heaviest crate with the lightest available one is always safe.",
    expected_time_complexity: "O(n log n)",
    expected_space_complexity: "O(1) beyond sorting",
    common_mistakes: [
      "Pairing heaviest with second-heaviest instead of heaviest with lightest — fails cases like [1, 4, 5] with limit 6.",
      "Trying to place three or more crates in one pod; the two-crate cap is a hard constraint.",
      "Skipping the sort and greedily pairing adjacent input crates.",
      "Off-by-one when the two pointers meet (a single remaining crate still needs its own pod).",
    ],
    follow_up_questions: [
      "Prove why greedily pairing the heaviest crate with the lightest one that fits is optimal.",
      "What if pods could hold up to three crates? Why does the problem get significantly harder?",
      "What if crates arrive as a stream and you must assign pods online?",
    ],
  },
  {
    slug: "minimum-conveyor-speed",
    title: "Minimum Conveyor Speed",
    difficulty: "Medium",
    tags: ["Binary Search", "Arrays"],
    statement: `A sorting warehouse receives parcel batches, where \`batches[i]\` is the number of parcels in the i-th batch. A conveyor runs at an integer speed \`s\`: during one hour it can process up to \`s\` parcels, but only from a single batch. If a batch finishes mid-hour, the remaining time in that hour is wasted — the conveyor cannot start another batch until the next hour.

The night shift lasts \`hours\` hours, and the input guarantees \`hours >= batches.length\`. Return the minimum integer speed \`s\` at which every batch can be processed before the shift ends.`,
    examples: [
      {
        input: "batches = [5, 9, 3], hours = 4",
        output: "5",
        explanation:
          "At speed 5: ceil(5/5) + ceil(9/5) + ceil(3/5) = 1 + 2 + 1 = 4 hours. At speed 4 it needs 2 + 3 + 1 = 6 hours — too slow.",
      },
      {
        input: "batches = [4, 4, 4], hours = 6",
        output: "2",
        explanation: "Speed 2 needs 2 + 2 + 2 = 6 hours exactly. Speed 1 needs 12.",
      },
      {
        input: "batches = [7], hours = 3",
        output: "3",
        explanation: "ceil(7/3) = 3 hours. Speed 2 would need 4 hours.",
      },
    ],
    constraints: `1 <= batches.length <= 10^4
1 <= batches[i] <= 10^9
batches.length <= hours <= 10^9`,
    starter_code: {
      python: `def min_conveyor_speed(batches: list[int], hours: int) -> int:
    # Minimum integer speed that finishes all batches within the shift.
    pass
`,
      javascript: `/**
 * @param {number[]} batches
 * @param {number} hours
 * @return {number}
 */
function minConveyorSpeed(batches, hours) {
  // Minimum integer speed that finishes all batches within the shift.
}
`,
    },
    expected_approach:
      "Binary search on the answer. The predicate 'speed s finishes within hours' is monotone: any speed above a working speed also works. Search s in [1, max(batches)], computing total hours as the sum of ceil(batch / s). Take the smallest s that satisfies the deadline.",
    expected_time_complexity: "O(n log(max(batches)))",
    expected_space_complexity: "O(1)",
    common_mistakes: [
      "Using integer division instead of ceiling when computing hours per batch.",
      "Binary searching over array indices rather than over the speed value — a very common conceptual slip.",
      "Wrong bounds: low must be 1 (not 0) and high need not exceed max(batches).",
      "Off-by-one in the loop condition/updates so the search misses the minimal feasible speed.",
      "Overflow concerns in fixed-width languages when summing hours; worth mentioning even in Python/JS.",
    ],
    follow_up_questions: [
      "What if the conveyor could switch batches mid-hour? How does the answer change and does the problem get easier?",
      "Suppose running at speed s costs s² per hour and you want the cheapest total cost, not the minimum speed. How would you approach that?",
    ],
  },
  {
    slug: "busiest-org-level",
    title: "Busiest Org Level",
    difficulty: "Medium",
    tags: ["Trees", "Graphs"],
    statement: `An HR analytics tool models a company as a reporting tree. Employee 0 is the CEO. You are given an array \`manager\` where \`manager[i]\` is the direct manager of employee i, and \`manager[0] = -1\` for the CEO. Every employee reports (directly or transitively) to the CEO.

The CEO sits at level 1, their direct reports at level 2, and so on. Return the level that contains the most employees. If several levels tie for the maximum, return the smallest such level.`,
    examples: [
      {
        input: "manager = [-1, 0, 0, 1, 1, 2]",
        output: "3",
        explanation: "Level 1: {0}. Level 2: {1, 2}. Level 3: {3, 4, 5}. Level 3 has the most employees.",
      },
      {
        input: "manager = [-1]",
        output: "1",
        explanation: "Only the CEO exists.",
      },
      {
        input: "manager = [-1, 0]",
        output: "1",
        explanation: "Levels 1 and 2 each hold one employee; the smallest tied level is 1.",
      },
    ],
    constraints: `1 <= manager.length <= 10^5
manager[0] = -1
0 <= manager[i] < manager.length for i >= 1
The structure is a valid tree rooted at employee 0`,
    starter_code: {
      python: `def busiest_level(manager: list[int]) -> int:
    # Levels are 1-indexed from the CEO. Return the smallest busiest level.
    pass
`,
      javascript: `/**
 * @param {number[]} manager
 * @return {number}
 */
function busiestLevel(manager) {
  // Levels are 1-indexed from the CEO. Return the smallest busiest level.
}
`,
    },
    expected_approach:
      "Build an adjacency list of direct reports, then BFS from the CEO counting nodes per level; track the best level. Equivalently, compute each employee's depth iteratively (or with memoized parent walks) and bucket-count depths. Both are linear.",
    expected_time_complexity: "O(n)",
    expected_space_complexity: "O(n)",
    common_mistakes: [
      "Recursive DFS without considering recursion depth — a 10^5-long management chain overflows the stack in Python and JS.",
      "Walking up the manager chain for every employee without memoization: O(n²) on a degenerate chain.",
      "Assuming each manager has at most two reports (it is a general tree, not binary).",
      "Returning the employee count instead of the level, or 0-indexing the level.",
      "Missing the tie-breaking rule (smallest level wins).",
    ],
    follow_up_questions: [
      "How would you also return the average number of direct reports per manager at that level?",
      "If reporting lines change frequently (manager updates arrive as events), how would you keep the answer fresh without recomputing from scratch?",
    ],
  },
  {
    slug: "isolated-server-clusters",
    title: "Isolated Server Clusters",
    difficulty: "Medium",
    tags: ["Graphs"],
    statement: `A data center audit lists \`n\` servers, labeled 0 to n-1, and a list of physical cables, where \`cables[i] = [a, b]\` means servers a and b are directly connected. Connectivity is transitive: if a–b and b–c are cabled, then a, b, c can all exchange data.

A cluster is a maximal group of servers that can all reach each other. Servers with no cables form clusters of size one. Return the number of clusters.`,
    examples: [
      {
        input: "n = 5, cables = [[0, 1], [1, 2], [3, 4]]",
        output: "2",
        explanation: "Clusters: {0, 1, 2} and {3, 4}.",
      },
      {
        input: "n = 4, cables = []",
        output: "4",
        explanation: "No cables — every server is its own cluster.",
      },
      {
        input: "n = 3, cables = [[0, 1], [1, 2], [0, 2]]",
        output: "1",
        explanation: "All three servers are mutually reachable; redundant cables don't create new clusters.",
      },
    ],
    constraints: `1 <= n <= 10^5
0 <= cables.length <= 2 * 10^5
cables[i] = [a, b] with 0 <= a, b < n and a != b
Duplicate cables may appear`,
    starter_code: {
      python: `def count_clusters(n: int, cables: list[list[int]]) -> int:
    # Count maximal groups of mutually reachable servers.
    pass
`,
      javascript: `/**
 * @param {number} n
 * @param {number[][]} cables
 * @return {number}
 */
function countClusters(n, cables) {
  // Count maximal groups of mutually reachable servers.
}
`,
    },
    expected_approach:
      "Either graph traversal or Union-Find. Traversal: build an adjacency list, iterate over all servers, and start a BFS/DFS from each unvisited one, incrementing a counter. Union-Find: start with n components, union each cable's endpoints, and decrement the count on every successful merge. Union-Find with path compression is a strong answer worth discussing.",
    expected_time_complexity: "O(n + e)  (or O((n + e) α(n)) with Union-Find)",
    expected_space_complexity: "O(n + e)",
    common_mistakes: [
      "Forgetting isolated servers by iterating only over cable endpoints instead of all n servers.",
      "Recursive DFS blowing the stack on a 10^5-node path — use an explicit stack or BFS.",
      "Union-Find without rank/size or path compression, degrading toward O(n²) on adversarial inputs.",
      "Counting edges or visited nodes instead of traversal starts.",
      "Not handling duplicate cables gracefully (they should simply be no-ops).",
    ],
    follow_up_questions: [
      "What is the minimum number of new cables required to merge everything into one cluster, and when is it impossible if you may only relocate existing cables?",
      "How would you answer cluster-count queries interleaved with live cable additions (dynamic connectivity)?",
    ],
  },
  {
    slug: "freelance-contract-scheduler",
    title: "Freelance Contract Scheduler",
    difficulty: "Hard",
    tags: ["Dynamic Programming", "Binary Search"],
    statement: `A freelance engineer receives contract offers for the year. Each contract is given as \`contracts[i] = [start, end, pay]\`: it occupies the days from \`start\` up to but not including \`end\`, and pays \`pay\` on completion. The engineer can work on only one contract at a time, but may start a new contract on the same day a previous one ends (intervals are half-open).

Return the maximum total pay achievable by choosing a set of non-overlapping contracts.`,
    examples: [
      {
        input: "contracts = [[1, 3, 50], [2, 4, 10], [3, 5, 40], [3, 6, 70]]",
        output: "120",
        explanation: "Take [1, 3) for 50, then [3, 6) for 70. Total 120 beats any other combination.",
      },
      {
        input: "contracts = [[1, 3, 5], [2, 4, 6]]",
        output: "6",
        explanation: "The two contracts overlap on days 2–3, so only one can be taken.",
      },
      {
        input: "contracts = [[5, 6, 10]]",
        output: "10",
        explanation: "A single contract is always taken.",
      },
    ],
    constraints: `1 <= contracts.length <= 5 * 10^4
1 <= start < end <= 10^9
1 <= pay <= 10^6`,
    starter_code: {
      python: `def max_total_payment(contracts: list[list[int]]) -> int:
    # contracts[i] = [start, end, pay]; intervals are half-open [start, end).
    pass
`,
      javascript: `/**
 * @param {number[][]} contracts  // [start, end, pay]
 * @return {number}
 */
function maxTotalPayment(contracts) {
  // Intervals are half-open [start, end).
}
`,
    },
    expected_approach:
      "Weighted interval scheduling. Sort contracts by end day. Let dp[i] be the best pay using the first i contracts (sorted). For contract i, binary search for the last contract whose end <= start_i; then dp[i] = max(dp[i-1], dp[j] + pay_i). Days range up to 10^9, so DP must be over contracts, not days.",
    expected_time_complexity: "O(n log n)",
    expected_space_complexity: "O(n)",
    common_mistakes: [
      "Greedy by highest pay or earliest end — both fail; this is the weighted variant, and candidates should articulate why unweighted greedy logic breaks.",
      "DP over calendar days: days go up to 10^9, so O(days) arrays are infeasible without coordinate compression.",
      "Boundary error on half-open intervals: a contract may start exactly when another ends, so the binary search predicate must be end <= start, not end < start.",
      "Binary searching the unsorted array or sorting by start while searching by end.",
      "Recursion without memoization, exponential blowup.",
    ],
    follow_up_questions: [
      "How would you reconstruct which contracts were chosen, not just the maximum pay?",
      "What if the engineer could run at most k contracts concurrently?",
      "What if each contract also had a cancellation penalty when skipped — does the structure change?",
    ],
  },
  {
    slug: "full-coverage-shift-window",
    title: "Full-Coverage Shift Window",
    difficulty: "Hard",
    tags: ["Sliding Window", "HashMap", "Strings"],
    statement: `A hospital ward keeps a minute-by-minute staffing log as a string \`log\`, where each character identifies the role of the staff member who checked in that minute (characters may repeat). A compliance audit specifies a string \`required\`: every character in it is a role that must be covered, and if a role appears multiple times in \`required\`, the window must contain at least that many check-ins of that role.

Return the shortest contiguous substring of \`log\` that covers all required check-ins. If no such window exists, return the empty string. The answer is guaranteed to be unique when it exists.`,
    examples: [
      {
        input: 'log = "badbca", required = "abc"',
        output: '"bca"',
        explanation: 'The substring "bca" (indices 3–5) contains a, b, and c. No shorter window covers all three roles.',
      },
      {
        input: 'log = "aa", required = "aaa"',
        output: '""',
        explanation: "The log never contains three 'a' check-ins simultaneously in any window (or at all).",
      },
      {
        input: 'log = "zzz", required = "z"',
        output: '"z"',
        explanation: "A single character suffices.",
      },
    ],
    constraints: `1 <= log.length, required.length <= 10^5
log and required consist of ASCII letters (a-z, A-Z), case-sensitive`,
    starter_code: {
      python: `def shortest_coverage_window(log: str, required: str) -> str:
    # Shortest substring of log covering every character of required
    # (with multiplicity). Return "" if impossible.
    pass
`,
      javascript: `/**
 * @param {string} log
 * @param {string} required
 * @return {string}
 */
function shortestCoverageWindow(log, required) {
  // Shortest substring covering every character of required (with
  // multiplicity). Return "" if impossible.
}
`,
    },
    expected_approach:
      "Sliding window with two frequency maps. Precompute required counts. Expand the right edge, tracking how many required characters are fully satisfied ('formed'). Once every requirement is met, shrink from the left as far as possible while still valid, updating the best window. The formed counter must only change when a character's count crosses its exact requirement.",
    expected_time_complexity: "O(|log| + |required|)",
    expected_space_complexity: "O(k) where k = distinct required characters",
    common_mistakes: [
      "Checking window validity by comparing full maps on every step — turns O(n) into O(n · k) or worse.",
      "Handling multiplicity wrong: incrementing 'formed' every time a required character appears rather than only when its count reaches the requirement exactly.",
      "Shrinking the window only after the scan instead of aggressively while it remains valid, missing shorter answers.",
      "Recording the best window with wrong slice bounds (inclusive vs exclusive end).",
      "Generating all substrings — O(n²) windows with O(n) checks is hopeless at 10^5.",
    ],
    follow_up_questions: [
      "How would your solution change if one required role were allowed to be missing?",
      "Could you process the log as a live stream and report the current best window after every minute?",
      "What if required roles had priorities and you wanted the lexicographically-best among all shortest windows?",
    ],
  },
];
