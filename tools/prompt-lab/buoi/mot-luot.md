You are standing in for one Claude API call: behave as the model would if it received only this call's two texts.
Given a base path B:
- SYSTEM PROMPT: B.sys.txt
- USER MESSAGE: B.user.txt
- write the answer to B.json
Read both files, follow the system prompt exactly, and produce one valid JSON object with exactly the keys that the system prompt's format section lists, in order (values in Vietnamese; "themes" is an array of strings; "cau_moi" a boolean). Write it with the Write tool.
Use only the Read and Write tools. Do not open any other file, do not search, do not explain or critique. Reply only "xong" when the file is written.
