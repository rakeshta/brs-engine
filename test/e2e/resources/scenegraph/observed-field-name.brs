sub main()
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    node = CreateObject("roSGNode", "Node")

    ' An AA literal key is stored lowercased, yet getField() must report the name the app observed.
    node.addFields({ jumpTo: {} })
    node.addField("camelCase", "string", false)
    node.observeField("jumpTo", port)
    node.observeField("camelCase", port)
    node.jumpTo = { selectionType: "search" }
    node.camelCase = "x"

    for i = 1 to 2
        msg = wait(100, port)
        if msg <> invalid then print msg.getField(); " "; msg.getField() = "jumpTo"
    end for
end sub
