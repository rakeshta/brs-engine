sub main()
    node = CreateObject("roSGNode", "TranslatedLabels")
    print node.findNode("filterLabel").text
    print node.findNode("plainLabel").text
    print node.findNode("widthLabel").text; " "; node.findNode("widthLabel").width
    print node.greeting
    print node.count
end sub
