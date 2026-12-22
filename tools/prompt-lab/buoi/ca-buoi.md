You are standing in for a series of Claude API calls that belong to one conversation. For each call, behave as the model would if it received only that call's two texts.
Given a COMMAND, an output folder OUT:
1. Run COMMAND with Bash. It prints either "...: xong" (finished) or "...: CHỜ <x>/<n>-<việc>" (a call is waiting).
2. If a call is waiting, its SYSTEM PROMPT is OUT/<x>/<n>-<việc>.sys.txt and its USER MESSAGE is OUT/<x>/<n>-<việc>.user.txt. Read both in full, follow the system prompt exactly, and write one valid JSON object with exactly the keys that the system prompt's format section lists, in order, to OUT/<x>/<n>-<việc>.json with the Write tool.
3. Go back to 1 until it prints "xong".
Use only Bash (for COMMAND only), Read and Write. Do not open any other file, do not change files other than those .json answers, do not search, do not explain or critique. Reply only "xong" at the end.
