const vim = {
  id: 'vim', title: 'Vim', color: 'lime',
  category: 'DevOps',
  description: 'Modes, motions, editing, search and replace, windows, macros and settings',
  sections: [
    {
      title: 'Survive',
      items: [
        { label: 'Open, save, quit', language: 'bash', code: `vim file.txt\nvim +42 file.txt     # open at line 42\n:w                   # save\n:q                   # quit\n:wq   or  ZZ         # save and quit\n:q!   or  ZQ         # quit and throw changes away\n:w !sudo tee %       # save a file you forgot to open with sudo\n:e!                  # go back to the saved version` },
        { label: 'Modes', language: 'text', code: `Esc        normal: move and give commands (home base)\ni  a       type before / after the cursor\nI  A       type at the start / end of the line\no  O       new line below / above\nv  V       select characters / lines\nCtrl-v     select a block\nR          type over what is there\n:          run a command` },
      ]
    },
    {
      title: 'Move',
      items: [
        { label: 'Small moves', language: 'text', code: `h j k l        left, down, up, right\nw  b  e        next word, back a word, end of word\nW  B  E        the same, but only spaces split words\n0  ^  $        start of line, first letter, end of line\nf, t,          jump onto / just before the next comma\n;  ,           repeat the jump forwards / backwards` },
        { label: 'Big moves', language: 'text', code: `gg  G          top / bottom of the file\n42G  or :42    line 42\nCtrl-d Ctrl-u  half a page down / up\n{  }           previous / next empty line\n%              matching bracket\nH M L          top, middle, bottom of the screen\nzz             put this line in the middle\nCtrl-o Ctrl-i  back / forward through places you jumped from\ngd             go to where a local name is defined` },
        { label: 'Marks', language: 'text', code: `ma       remember this place as a\n\`a       go back to it (exact spot)\n'a       go back to the line\n\`\`       where you were before the last jump\nmA       capital letter: works from any file` },
      ]
    },
    {
      title: 'Edit',
      items: [
        { label: 'Action + motion', language: 'text', code: `d  delete (cut)     c  change (cut, then type)     y  copy\n>  indent           =  fix indentation            gU gu  upper / lower case\n\ndw    delete a word           d$ or D   to the end of the line\ndd    delete the line         3dd       three lines\nci"   change inside quotes    ca(       change the brackets too\ndt,   delete up to the comma  yap       copy the paragraph\ngg=G  tidy the whole file` },
        { label: 'Text objects', language: 'text', code: `i = inside, a = around (with the edges)\n\niw aw    word          i" a"    quotes\ni( a(    brackets      i{ a{    braces\nit at    HTML tag      ip ap    paragraph` },
        { label: 'Quick fixes', language: 'text', code: `x        delete a character         r e     replace it with e\nJ        join with the next line    ~       flip upper and lower case\nu        undo                       Ctrl-r  redo\n.        do the last change again\np  P     paste after / before\nxp       swap two letters           ddp     swap two lines\nCtrl-a Ctrl-x   add / subtract 1 from a number` },
      ]
    },
    {
      title: 'Search & Replace',
      items: [
        { label: 'Search', language: 'text', code: `/word    forwards        ?word    backwards\nn  N     next / previous match\n*  #     the word under the cursor, forwards / backwards\n/word\\c  ignore case\n:noh     stop highlighting` },
        { label: 'Replace', language: 'bash', code: `:s/old/new/            # first one on this line\n:s/old/new/g           # all on this line\n:%s/old/new/g          # whole file\n:%s/old/new/gc         # ask each time\n:'<,'>s/old/new/g      # only the selection\n:%s/\\<cat\\>/dog/g      # whole words only\n:%s/\\(\\w\\+\\), \\(\\w\\+\\)/\\2 \\1/   # swap "Last, First"\n:%s/\\s\\+$//e           # remove spaces at line ends` },
        { label: 'Change every match', language: 'bash', code: `:g/TODO/d              # delete lines with TODO\n:v/keep/d              # delete lines without keep\n:g/^import/m0          # move the imports to the top\n:%sort u               # sort, remove repeats\n:%!jq .                # send the file through another program` },
      ]
    },
    {
      title: 'Files & Windows',
      items: [
        { label: 'Splits and tabs', language: 'text', code: `:sp file  :vsp file    split across / side by side\nCtrl-w h j k l         move between splits\nCtrl-w =               make them equal\nCtrl-w o               keep only this one\n:tabnew file   gt  gT  tabs: open, next, previous` },
        { label: 'Open files', language: 'text', code: `:e path      open              :ls    list open files\n:b name      switch to one     :bn :bp   next, previous\nCtrl-^       the last file     :bd    close\ngf           open the file name under the cursor\n:Ex          browse folders\n:vimgrep /todo/ **/*.js   then  :copen  :cnext` },
      ]
    },
    {
      title: 'Power Tools',
      items: [
        { label: 'Registers and clipboard', language: 'text', code: `"ay  "ap     copy into / paste from register a\n"+y  "+p     the system clipboard\n"0p          the last thing you copied, even after deleting\n"_d          delete without keeping it\n:reg         see them all\nCtrl-r a     paste register a while typing` },
        { label: 'Macros', language: 'text', code: `qa     start recording into a\n...    do the edit, finish on the next line\nq      stop\n@a     play it       @@   again       20@a   twenty times` },
        { label: 'Edit many lines at once', language: 'text', code: `Ctrl-v  move down  I  type  Esc     add to the start of each line\nCtrl-v  move down  $  A  type  Esc  add to the end\nV  select  :norm A;                 run "A;" on every line\nV  select  >                        indent; press . for more` },
        { label: 'A small .vimrc', language: 'vim', code: `syntax on\nfiletype plugin indent on\nset number relativenumber\nset expandtab tabstop=2 shiftwidth=2\nset ignorecase smartcase incsearch hlsearch\nset undofile undodir=~/.vim/undo\nset clipboard=unnamed\nlet mapleader = " "\nnnoremap <leader>w :w<CR>\nnnoremap <Esc><Esc> :noh<CR>\ninoremap jk <Esc>`, note: 'Create the undo folder first: mkdir -p ~/.vim/undo' },
      ]
    },
  ]
}

export default vim
