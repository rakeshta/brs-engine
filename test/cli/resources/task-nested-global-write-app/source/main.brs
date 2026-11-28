sub Main()
    screen = CreateObject("roSGScreen")
    port = CreateObject("roMessagePort")
    screen.setMessagePort(port)
    m.global = screen.getGlobalNode()
    m.global.addFields({ gval: "init" })
    scene = screen.CreateScene("MainScene")
    screen.show()
    for i = 0 to 100
        msg = wait(20, port)
    end for
    print "MAIN: global.gval=" + m.global.gval
    print "MAIN: scene.childResult=" + scene.childResult
end sub
