sub main()
    print "before"
    x = needsValue()
    print "after"
end sub

function needsValue() as string
    print "inside"
    return
end function
