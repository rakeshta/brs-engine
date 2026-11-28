sub main()
    a = [{k: 1, id: "a"}, {k: 2, id: "b"}, {k: 1, id: "c"}, {k: 2, id: "d"}]
    a.SortBy("k", "r")
    print "sortBy r ties: " + ids(a)
    j = ParseJson("[{""createdAt"":3,""id"":""a""},{""createdAt"":1,""id"":""b""},{""createdAt"":2,""id"":""c""}]")
    j.SortBy("createdAt")
    print "sortBy json key: " + ids(j)
    n = [3, "x", 1, "y", 2]
    n.Sort("r")
    print "sort r: " + FormatJson(n)
    cs = {}
    cs.SetModeCaseSensitive()
    cs["a"] = 1
    cs["A"] = 2
    print "values: " + FormatJson(cs.Values())
    print "items: " + cs.Items()[0].key + "=" + cs.Items()[0].value.toStr() + " " + cs.Items()[1].key + "=" + cs.Items()[1].value.toStr()
    print "json: " + FormatJson(cs)
    q = {}
    q["a" + chr(34) + "b"] = 1
    print "escaped key: " + FormatJson(q)
    print "round trip: " + ParseJson(FormatJson(q)).Keys()[0]
    print "isEmpty: " + {}.IsEmpty().toStr() + " " + {x: 1}.IsEmpty().toStr()
end sub

function ids(a as object) as string
    s = ""
    for each e in a
        s = s + e.id
    end for
    return s
end function
