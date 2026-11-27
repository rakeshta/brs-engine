sub main()
    group = CreateObject("roSGNode", "DetachingGroup")
    declared = group.findNode("declared")
    print "declared: "; type(declared); " "; declared.text; " parent "; type(declared.getParent())
    print "runtime: "; type(group.findNode("runtime"))
    print "row: "; group.findNode("row").getChildCount()
end sub
