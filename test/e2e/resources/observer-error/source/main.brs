sub main()
    node = CreateObject("roSGNode", "ObserverError")
    try
        node.state = { a: 1 }
        print "no error"
    catch e
        printError("dotted set", e)
    end try
    try
        node["state"] = { a: 2 }
        print "no error"
    catch e
        printError("indexed set", e)
    end try
end sub

sub printError(label as string, e as object)
    print label; ": "; e.number; " "; e.message
    for each frame in e.backtrace
        print "  "; frame.function; " line"; frame.line_number
    end for
end sub
