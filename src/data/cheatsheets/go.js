const go = {
  id: 'go', title: 'Go', color: 'cyan',
  category: 'Languages',
  description: 'Go syntax, slices, interfaces, errors, goroutines, HTTP and testing',
  sections: [
    {
      title: 'Basics',
      items: [
        { label: 'Program and variables', language: 'go', code: `package main\n\nimport "fmt"\n\nconst Pi = 3.14\n\nfunc main() {\n	var count int           // zero value: 0\n	name := "Ada"           // type worked out; only inside functions\n	a, b := 1, 2\n	a, b = b, a\n	fmt.Println(name, count, a, b)\n	fmt.Printf("%v %+v %T %q %.2f\\n", a, b, name, name, Pi)\n}` },
        { label: 'Types and conversion', language: 'go', code: `var (\n	i  int     = 42\n	f  float64 = float64(i)   // conversions are always written out\n	b  byte    = 'a'\n	r  rune    = '世'\n	ok bool\n)\nn, err := strconv.Atoi("42")\ns := strconv.Itoa(42)\n// zero values: 0, "", false, nil` },
        { label: 'if, for, switch', language: 'go', code: `if n, err := parse(s); err != nil {   // n and err exist only here\n	return err\n} else if n > 10 {\n	fmt.Println("big")\n}\n\nfor i := 0; i < 3; i++ {}\nfor i := range 3 { fmt.Println(i) }   // Go 1.22+\nfor running {}                        // while\nfor {}                                // forever\n\nswitch day {\ncase "sat", "sun":\n	fmt.Println("rest")               // no break needed\ndefault:\n	fmt.Println("work")\n}` },
        { label: 'Functions and defer', language: 'go', code: `func divide(a, b float64) (float64, error) {\n	if b == 0 {\n		return 0, errors.New("divide by zero")\n	}\n	return a / b, nil\n}\nfunc sum(nums ...int) (total int) {\n	for _, n := range nums {\n		total += n\n	}\n	return\n}\nf, err := os.Open("a.txt")\nif err != nil { return err }\ndefer f.Close()                       // runs when the function returns` },
      ]
    },
    {
      title: 'Slices, Maps & Strings',
      items: [
        { label: 'Slices', language: 'go', code: `s := []int{1, 2, 3}\ns = append(s, 4, 5)\ns[1:3]                    // shares memory with s\nlen(s); cap(s)\nt := make([]int, 0, 100)  // length 0, room for 100\nc := slices.Clone(s)\n\nslices.Sort(s)\nslices.Contains(s, 3)\ni, found := slices.BinarySearch(s, 3)\ns = slices.Delete(s, 0, 1)   // remove items 0 up to 1` },
        { label: 'Maps', language: 'go', code: `ages := map[string]int{"ada": 36}\nages["bob"] = 41\nage, ok := ages["eve"]    // 0, false\ndelete(ages, "bob")\nfor name, age := range ages {   // order is random\n	fmt.Println(name, age)\n}\nkeys := slices.Sorted(maps.Keys(ages))   // Go 1.23+` },
        { label: 'Strings', language: 'go', code: `strings.Split("a,b", ",")\nstrings.Join([]string{"a", "b"}, "-")\nstrings.Contains(s, "x"); strings.TrimSpace(s); strings.ToUpper(s)\nstrings.Fields(" a  b ")       // ["a" "b"]\nlen("é")                       // 2: bytes\nutf8.RuneCountInString("é")    // 1\nfor i, r := range "héy" {}     // runes\n\nvar b strings.Builder          // fast repeated appends\nb.WriteString("hi")\nb.String()` },
      ]
    },
    {
      title: 'Structs, Interfaces & Generics',
      items: [
        { label: 'Structs and methods', language: 'go', code: `type User struct {\n	ID    int    \`json:"id"\`\n	Email string \`json:"email,omitempty"\`\n}\n\nfunc (u User) Label() string    { return fmt.Sprintf("#%d", u.ID) }  // gets a copy\nfunc (u *User) Rename(e string) { u.Email = e }                      // changes the original\n\nu := User{ID: 1, Email: "a@b.c"}\np := &u\np.Rename("x@y.z")               // no -> needed\n\ntype Admin struct {\n	User                        // embedding: Admin has every User field and method\n	Level int\n}` },
        { label: 'Interfaces', language: 'go', code: `type Shape interface{ Area() float64 }\n\ntype Square struct{ Side float64 }\nfunc (s Square) Area() float64 { return s.Side * s.Side }   // satisfied automatically\n\nvar s Shape = Square{2}\nif sq, ok := s.(Square); ok {   // type assertion\n	fmt.Println(sq.Side)\n}\nswitch v := s.(type) {\ncase Square:\n	fmt.Println(v.Side)\ncase nil:\n	fmt.Println("nothing")\n}` },
        { label: 'Generics', language: 'go', code: `func Map[T, U any](in []T, f func(T) U) []U {\n	out := make([]U, 0, len(in))\n	for _, v := range in {\n		out = append(out, f(v))\n	}\n	return out\n}\n\ntype Number interface{ ~int | ~float64 }\nfunc Sum[T Number](nums []T) (total T) {\n	for _, n := range nums { total += n }\n	return\n}` },
      ]
    },
    {
      title: 'Errors',
      items: [
        { label: 'Wrap and check', language: 'go', code: `var ErrNotFound = errors.New("not found")\n\nfunc load(id int) error {\n	return fmt.Errorf("load user %d: %w", id, ErrNotFound)   // %w keeps the original\n}\n\nerr := load(7)\nerrors.Is(err, ErrNotFound)        // true\n\nvar pathErr *fs.PathError\nif errors.As(err, &pathErr) {\n	fmt.Println(pathErr.Path)\n}` },
        { label: 'panic and recover', language: 'go', code: `func safe(f func()) (err error) {\n	defer func() {\n		if r := recover(); r != nil {\n			err = fmt.Errorf("panic: %v", r)\n		}\n	}()\n	f()\n	return nil\n}`, note: 'Return errors for things that can happen. Panic only for bugs.' },
      ]
    },
    {
      title: 'Concurrency',
      items: [
        { label: 'Goroutines and channels', language: 'go', code: `ch := make(chan int)          // unbuffered: send waits for a receiver\nbuf := make(chan int, 10)     // buffered\n\ngo func() {\n	defer close(ch)           // only the sender closes\n	for i := range 3 { ch <- i }\n}()\nfor v := range ch {           // ends when the channel is closed\n	fmt.Println(v)\n}` },
        { label: 'select, timeouts and context', language: 'go', code: `ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)\ndefer cancel()\n\nselect {\ncase v := <-ch:\n	fmt.Println(v)\ncase <-ctx.Done():\n	return ctx.Err()\n}` },
        { label: 'WaitGroup and Mutex', language: 'go', code: `var (\n	wg    sync.WaitGroup\n	mu    sync.Mutex\n	total int\n)\nfor i := range 10 {\n	wg.Add(1)\n	go func() {\n		defer wg.Done()\n		mu.Lock()\n		defer mu.Unlock()\n		total += i\n	}()\n}\nwg.Wait()` },
        { label: 'errgroup', language: 'go', code: `g, ctx := errgroup.WithContext(ctx)   // golang.org/x/sync/errgroup\ng.SetLimit(5)\nfor _, url := range urls {\n	g.Go(func() error { return fetch(ctx, url) })\n}\nif err := g.Wait(); err != nil {      // the first error cancels the rest\n	return err\n}` },
      ]
    },
    {
      title: 'HTTP, JSON & Files',
      items: [
        { label: 'HTTP server', language: 'go', code: `mux := http.NewServeMux()\nmux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {   // Go 1.22+\n	w.Header().Set("Content-Type", "application/json")\n	json.NewEncoder(w).Encode(map[string]string{"id": r.PathValue("id")})\n})\nlog.Fatal(http.ListenAndServe(":8080", mux))` },
        { label: 'HTTP client and JSON', language: 'go', code: `client := &http.Client{Timeout: 5 * time.Second}   // the default client never times out\nresp, err := client.Get("https://api.example.com/users/1")\nif err != nil { return err }\ndefer resp.Body.Close()\nif resp.StatusCode != http.StatusOK {\n	return fmt.Errorf("status %s", resp.Status)\n}\nvar u User\nif err := json.NewDecoder(resp.Body).Decode(&u); err != nil { return err }\n\ndata, err := json.MarshalIndent(u, "", "  ")` },
        { label: 'Files', language: 'go', code: `data, err := os.ReadFile("in.txt")\nerr = os.WriteFile("out.txt", data, 0o644)\n\nscanner := bufio.NewScanner(file)\nfor scanner.Scan() {\n	fmt.Println(scanner.Text())\n}\nif err := scanner.Err(); err != nil { return err }` },
      ]
    },
    {
      title: 'Testing & Tools',
      items: [
        { label: 'Table tests and benchmarks', language: 'go', code: `func TestAdd(t *testing.T) {\n	tests := map[string]struct{ a, b, want int }{\n		"small":    {1, 2, 3},\n		"negative": {-1, 1, 0},\n	}\n	for name, tc := range tests {\n		t.Run(name, func(t *testing.T) {\n			if got := Add(tc.a, tc.b); got != tc.want {\n				t.Errorf("got %d, want %d", got, tc.want)\n			}\n		})\n	}\n}\nfunc BenchmarkAdd(b *testing.B) {\n	for b.Loop() { Add(1, 2) }        // Go 1.24+\n}` },
        { label: 'Commands', language: 'bash', code: `go mod init example.com/app\ngo get github.com/jackc/pgx/v5\ngo mod tidy\ngo run .\ngo build -o app .\nGOOS=linux GOARCH=arm64 go build    # build for another machine\ngo test ./... -race -cover\ngo test -run TestAdd -v\ngo test -bench=. -benchmem\ngofmt -w . && go vet ./...` },
        { label: 'Gotchas', language: 'go', code: `var m map[string]int\nm["a"] = 1                 // panic: make the map first\n\nb := a[:2]\nb = append(b, 9)           // may overwrite a[2]: use slices.Clone\n\nvar p *MyErr = nil\nvar err error = p\nerr != nil                 // true! an interface holding a nil pointer is not nil\n// Unused variables and imports are compile errors\n// Capital letter = visible outside the package` },
      ]
    },
  ]
}

export default go
