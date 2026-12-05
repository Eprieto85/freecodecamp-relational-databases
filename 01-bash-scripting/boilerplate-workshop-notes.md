# Learn Bash by Building a Boilerplate: workshop notes

Completed in freeCodeCamp's CodeRoad (GitHub Codespaces), December 2026.
Worked in `/workspace/project` on a practice `website` folder.

## Commands practiced

| Command | What it does | Example used |
|---|---|---|
| `echo` | Prints text | `echo hello terminal` |
| `pwd` | Prints the full path of the current directory | `pwd` |
| `ls` / `ls -la` | Lists files (`-la`: long format, hidden files) | `ls -la client/assets/images` |
| `cd` | Changes directory (`..` goes up one level) | `cd freeCodeCamp`, `cd ..` |
| `find -name` | Searches files or folders by name | `find -name "*images*"` |
| `mv` | Moves or renames files and folders | `mv header.png client/assets/images`, `mv website website-boilerplate` |
| `rm` | Removes files | `rm background.jpg` |
| `cp -r` | Copies a folder recursively | `cp -r website-boilerplate toms-website` |
| `clear` | Clears the terminal screen | `clear` |
| `exit` | Closes the terminal session | `exit` |

## Notes

- `find` with `-name` is the "correct flag" to search by name; wildcards (`*`) go inside quotes.
- `mv` is used both to move and to rename.
- `cp` needs `-r` to copy directories.
- Use `ls` often to check the result of each command.
