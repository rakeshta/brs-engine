sub main()
    node = CreateObject("roSGNode", "CallFuncCopy")
    items = node.callFunc("getItems")
    state = node.callFunc("getState")
    node.callFunc("removeFirst")
    print "returned array: "; items.count()
    print "returned assocarray: "; state.items.count()
    print "component: "; node.callFunc("itemCount")

    items.push(9)
    state.items.push(9)
    print "component after caller push: "; node.callFunc("itemCount")

    arr = ["a"]
    node.callFunc("mutate", arr)
    print "caller argument: "; arr.count()
end sub
