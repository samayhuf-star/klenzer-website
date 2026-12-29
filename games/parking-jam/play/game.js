/* Parking Jam Escape - self-contained */
const LEVELS = [{"n":6,"cars":[[0,3,2,"U"],[5,3,2,"U"],[0,0,2,"R"],[5,0,2,"U"]]},{"n":6,"cars":[[1,3,2,"U"],[2,4,2,"L"],[1,5,2,"L"],[0,0,2,"L"]]},{"n":6,"cars":[[3,1,2,"L"],[2,1,2,"D"],[2,5,2,"R"],[4,4,2,"D"],[3,3,2,"U"]]},{"n":6,"cars":[[2,0,2,"D"],[2,2,2,"D"],[2,4,2,"R"],[4,5,2,"L"],[4,3,2,"D"]]},{"n":6,"cars":[[0,1,2,"D"],[3,1,2,"R"],[1,4,2,"L"],[0,3,2,"R"],[3,2,2,"L"],[2,2,2,"D"]]},{"n":6,"cars":[[5,0,2,"D"],[1,2,2,"U"],[2,4,2,"U"],[4,4,2,"L"],[3,0,2,"D"],[2,2,2,"L"]]},{"n":6,"cars":[[2,1,2,"U"],[0,0,2,"D"],[0,3,2,"L"],[3,3,2,"R"],[4,2,2,"L"],[5,3,2,"U"],[2,0,2,"L"]]},{"n":6,"cars":[[4,5,2,"L"],[1,1,2,"D"],[2,4,2,"U"],[5,0,2,"D"],[2,3,2,"R"],[4,2,3,"U"],[3,1,2,"L"]]},{"n":6,"cars":[[0,0,3,"R"],[4,0,2,"R"],[3,2,2,"R"],[5,1,2,"D"],[0,3,2,"R"],[3,3,2,"D"],[3,5,3,"L"],[2,4,2,"U"]]},{"n":6,"cars":[[0,4,2,"R"],[4,1,2,"U"],[1,1,2,"D"],[5,3,2,"D"],[0,0,2,"D"],[3,0,2,"L"],[4,5,2,"L"],[1,0,2,"L"]]},{"n":6,"cars":[[4,2,2,"R"],[3,3,2,"R"],[3,5,2,"L"],[2,4,2,"U"],[1,1,2,"D"],[0,3,2,"U"],[1,3,2,"R"],[5,3,2,"U"],[2,1,2,"L"]]},{"n":6,"cars":[[3,0,3,"R"],[4,1,2,"L"],[2,3,2,"D"],[5,4,2,"U"],[3,3,2,"L"],[0,4,2,"R"],[3,1,2,"U"],[1,2,2,"D"],[2,5,2,"R"]]},{"n":6,"cars":[[1,1,3,"L"],[0,4,3,"L"],[2,2,2,"U"],[3,3,2,"D"],[4,4,2,"U"],[0,0,3,"D"],[1,2,2,"D"],[5,0,2,"D"],[3,0,2,"R"],[4,2,2,"L"]]},{"n":6,"cars":[[5,2,2,"D"],[5,0,2,"D"],[3,2,3,"U"],[0,3,2,"U"],[1,1,3,"L"],[0,0,2,"U"],[4,4,2,"L"],[1,2,2,"U"],[2,5,2,"L"],[1,4,2,"U"]]},{"n":6,"cars":[[1,0,2,"L"],[3,3,3,"L"],[2,5,2,"L"],[4,0,3,"D"],[2,1,2,"U"],[5,4,2,"U"],[2,3,2,"U"],[0,0,2,"U"],[0,2,2,"R"],[1,4,2,"U"],[0,3,2,"D"]]},{"n":6,"cars":[[0,5,2,"R"],[0,1,2,"U"],[4,3,2,"L"],[2,1,2,"U"],[3,4,2,"U"],[0,0,2,"L"],[0,3,2,"U"],[5,1,2,"D"],[4,0,2,"R"],[1,3,2,"L"],[3,1,2,"R"]]},{"n":6,"cars":[[3,4,2,"U"],[1,3,3,"U"],[4,0,2,"D"],[4,3,2,"L"],[2,3,2,"L"],[5,1,2,"D"],[0,0,2,"U"],[1,0,2,"U"],[2,2,3,"R"],[0,2,2,"D"],[2,4,2,"D"],[2,1,2,"R"]]},{"n":6,"cars":[[1,3,3,"U"],[3,4,3,"R"],[5,1,2,"D"],[3,2,2,"R"],[1,0,2,"L"],[0,2,2,"R"],[0,0,2,"D"],[3,5,2,"L"],[3,0,2,"D"],[2,2,2,"D"],[4,0,2,"L"],[2,4,2,"D"]]},{"n":7,"cars":[[2,4,2,"R"],[3,1,2,"U"],[1,4,2,"D"],[6,3,2,"U"],[0,6,2,"R"],[5,5,2,"L"],[2,5,2,"U"],[0,0,3,"L"],[3,5,2,"L"],[5,0,2,"L"],[0,1,2,"D"]]},{"n":7,"cars":[[1,2,2,"U"],[1,1,2,"R"],[4,3,3,"L"],[4,4,2,"R"],[1,4,3,"R"],[0,4,2,"U"],[4,0,2,"U"],[2,3,2,"L"],[6,4,2,"U"],[0,0,2,"U"],[1,6,2,"R"]]},{"n":7,"cars":[[2,2,3,"L"],[5,5,2,"L"],[2,0,2,"D"],[1,6,2,"R"],[3,5,2,"L"],[3,0,3,"R"],[0,3,3,"L"],[0,0,2,"R"],[1,1,2,"D"],[6,1,2,"D"],[5,6,2,"R"],[0,4,2,"U"]]},{"n":7,"cars":[[5,4,2,"R"],[0,4,2,"R"],[6,1,2,"U"],[6,5,2,"U"],[4,2,2,"U"],[5,0,2,"L"],[1,1,3,"U"],[2,3,2,"R"],[3,4,2,"R"],[2,6,2,"R"],[1,0,3,"L"],[0,0,2,"D"]]},{"n":7,"cars":[[1,3,2,"D"],[2,1,2,"L"],[5,4,2,"D"],[0,1,2,"U"],[5,2,2,"D"],[2,5,2,"R"],[1,1,2,"D"],[4,1,3,"U"],[6,0,2,"D"],[2,2,2,"U"],[0,5,2,"R"],[5,6,2,"L"]]},{"n":7,"cars":[[6,2,2,"D"],[4,3,2,"U"],[2,0,3,"R"],[3,2,3,"D"],[6,0,2,"U"],[4,2,2,"L"],[3,6,2,"L"],[0,3,3,"R"],[1,0,2,"D"],[2,1,2,"U"],[5,4,2,"L"],[0,4,2,"L"]]},{"n":7,"cars":[[5,3,2,"L"],[4,4,2,"L"],[2,6,2,"R"],[0,1,2,"D"],[1,3,2,"U"],[1,2,2,"R"],[5,1,2,"U"],[2,0,2,"L"],[6,5,2,"U"],[0,4,2,"D"],[4,5,2,"D"],[0,0,2,"L"],[5,0,2,"L"]]},{"n":7,"cars":[[4,5,2,"D"],[0,1,2,"D"],[1,4,3,"U"],[5,3,2,"U"],[0,3,3,"R"],[6,4,2,"D"],[3,0,2,"D"],[4,1,3,"R"],[5,2,2,"R"],[1,1,2,"L"],[3,2,2,"R"],[4,3,2,"U"],[5,6,2,"L"]]},{"n":7,"cars":[[0,4,3,"R"],[0,1,2,"R"],[1,0,3,"L"],[4,1,2,"U"],[1,2,2,"D"],[2,2,2,"L"],[6,2,3,"U"],[0,5,2,"U"],[3,4,3,"D"],[5,0,2,"L"],[1,5,2,"L"],[5,1,3,"U"],[2,1,2,"R"]]},{"n":7,"cars":[[1,4,2,"R"],[6,4,2,"U"],[0,6,2,"R"],[1,1,2,"D"],[3,1,2,"L"],[5,1,2,"R"],[1,3,2,"R"],[3,0,3,"L"],[2,0,2,"D"],[5,2,2,"R"],[5,5,2,"U"],[2,2,2,"R"],[0,4,2,"D"]]},{"n":7,"cars":[[4,5,2,"R"],[5,2,2,"L"],[1,5,2,"D"],[3,3,3,"R"],[2,6,3,"L"],[3,2,2,"L"],[1,2,2,"D"],[4,1,3,"L"],[3,4,3,"R"],[1,1,2,"L"],[5,6,2,"L"],[0,0,2,"U"],[6,3,2,"D"],[0,4,3,"R"]]},{"n":7,"cars":[[0,5,2,"U"],[1,0,2,"U"],[6,2,2,"D"],[3,2,2,"L"],[5,4,2,"L"],[2,6,3,"L"],[4,3,3,"D"],[5,1,2,"U"],[3,0,3,"R"],[1,3,2,"R"],[1,5,2,"L"],[6,5,2,"D"],[6,0,2,"D"],[0,0,2,"U"]]},{"n":7,"cars":[[5,4,2,"L"],[2,4,3,"D"],[6,1,3,"D"],[3,4,2,"D"],[1,2,3,"L"],[4,4,2,"D"],[1,3,3,"U"],[4,0,2,"D"],[0,0,3,"R"],[1,1,2,"L"],[2,3,2,"R"],[0,1,3,"U"],[0,6,2,"R"],[5,2,2,"U"]]},{"n":7,"cars":[[4,0,2,"D"],[5,1,2,"R"],[6,2,3,"D"],[2,2,2,"L"],[4,4,2,"L"],[1,5,2,"R"],[4,6,3,"L"],[4,3,2,"R"],[0,0,2,"R"],[0,1,2,"U"],[3,4,2,"D"],[0,4,3,"D"],[1,6,2,"L"],[2,0,2,"R"],[1,4,2,"L"]]},{"n":7,"cars":[[1,2,2,"U"],[2,4,2,"R"],[0,5,3,"R"],[4,3,3,"L"],[6,1,2,"U"],[1,1,3,"R"],[5,4,2,"U"],[4,0,3,"L"],[1,6,2,"L"],[4,6,2,"L"],[2,0,2,"L"],[6,4,3,"U"],[0,4,2,"R"],[3,5,2,"U"],[2,2,3,"R"]]},{"n":7,"cars":[[4,1,2,"U"],[2,5,2,"R"],[5,4,2,"U"],[4,3,2,"L"],[3,0,2,"L"],[6,2,2,"D"],[0,2,3,"D"],[6,4,2,"D"],[5,6,2,"R"],[2,0,2,"D"],[1,1,2,"D"],[0,6,2,"R"],[1,3,2,"L"],[6,0,2,"D"],[5,1,2,"U"]]},{"n":7,"cars":[[5,1,2,"L"],[3,4,3,"R"],[0,4,3,"U"],[2,5,2,"R"],[0,3,3,"R"],[3,2,2,"U"],[4,0,2,"L"],[2,1,2,"U"],[4,2,2,"U"],[6,4,3,"U"],[1,4,3,"U"],[4,5,2,"D"],[1,0,2,"L"],[5,2,2,"D"],[0,0,3,"U"]]},{"n":7,"cars":[[0,2,2,"R"],[3,2,2,"U"],[4,4,3,"U"],[1,0,2,"D"],[0,4,3,"U"],[4,3,2,"R"],[1,6,3,"L"],[0,0,2,"U"],[5,0,3,"D"],[4,1,2,"U"],[2,2,3,"U"],[3,4,2,"U"],[3,0,2,"R"],[6,2,2,"D"],[6,4,3,"D"],[5,4,2,"D"]]},{"n":7,"cars":[[3,1,2,"L"],[4,0,2,"R"],[4,2,3,"L"],[0,0,2,"U"],[6,4,2,"U"],[5,6,2,"R"],[2,6,2,"R"],[1,0,3,"R"],[2,1,3,"D"],[3,5,2,"R"],[5,1,2,"L"],[1,1,2,"U"],[3,3,2,"D"],[0,3,2,"R"],[4,3,2,"U"],[1,5,2,"U"]]},{"n":7,"cars":[[0,0,3,"R"],[5,1,2,"D"],[1,2,2,"R"],[6,5,2,"U"],[0,6,2,"R"],[3,0,3,"D"],[1,5,3,"L"],[4,1,2,"D"],[6,0,2,"U"],[2,6,2,"R"],[0,2,2,"D"],[4,6,2,"R"],[2,3,2,"L"],[1,4,2,"R"],[1,1,2,"R"],[6,2,2,"U"]]},{"n":7,"cars":[[6,1,2,"U"],[2,5,2,"R"],[0,4,3,"R"],[5,2,3,"U"],[2,2,2,"U"],[3,3,2,"D"],[2,1,2,"L"],[0,1,2,"U"],[5,0,2,"U"],[3,0,2,"R"],[6,4,2,"U"],[3,2,2,"L"],[3,6,2,"R"],[4,4,2,"U"],[1,0,2,"R"],[1,5,2,"U"]]},{"n":7,"cars":[[2,6,2,"R"],[5,4,2,"U"],[3,4,2,"L"],[0,1,3,"U"],[1,5,3,"R"],[4,0,2,"R"],[2,2,3,"R"],[6,2,2,"U"],[6,4,3,"U"],[0,0,2,"R"],[1,2,2,"U"],[4,6,2,"R"],[4,1,3,"L"],[4,3,2,"L"],[0,6,2,"R"],[0,4,2,"D"],[2,3,2,"L"]]},{"n":7,"cars":[[5,1,3,"U"],[5,5,2,"L"],[2,5,2,"U"],[0,0,3,"R"],[6,1,2,"D"],[0,3,3,"D"],[3,0,3,"R"],[0,6,2,"R"],[3,4,3,"R"],[3,2,2,"U"],[3,5,2,"L"],[2,2,3,"U"],[4,2,2,"U"],[0,1,2,"R"],[1,3,2,"U"],[3,6,2,"R"],[3,1,2,"R"]]},{"n":7,"cars":[[0,0,3,"D"],[4,1,3,"D"],[3,5,3,"R"],[1,5,2,"R"],[4,0,3,"L"],[6,2,3,"U"],[2,2,2,"L"],[3,4,2,"R"],[6,5,2,"D"],[1,3,2,"D"],[3,6,2,"R"],[2,3,2,"U"],[1,0,3,"D"],[5,2,2,"D"],[2,1,2,"R"],[1,6,2,"L"],[0,5,2,"D"]]},{"n":8,"cars":[[2,0,2,"D"],[4,4,2,"U"],[3,7,2,"R"],[5,5,3,"D"],[0,1,3,"U"],[5,0,2,"R"],[2,3,2,"L"],[3,5,2,"U"],[1,7,2,"R"],[1,2,3,"D"],[6,6,2,"L"],[6,3,2,"U"],[3,0,2,"U"],[0,5,2,"U"],[4,3,2,"R"],[7,3,3,"D"]]},{"n":8,"cars":[[1,4,2,"U"],[1,6,3,"L"],[6,4,2,"D"],[5,2,3,"U"],[1,1,2,"R"],[0,7,2,"L"],[0,2,2,"R"],[2,5,3,"R"],[4,2,3,"D"],[7,1,2,"D"],[4,0,2,"D"],[4,7,2,"L"],[6,7,2,"L"],[0,0,3,"R"],[0,3,2,"U"],[2,2,3,"U"]]},{"n":8,"cars":[[1,3,3,"D"],[5,0,3,"R"],[6,3,3,"D"],[4,2,2,"R"],[3,2,3,"U"],[2,1,2,"D"],[4,6,2,"U"],[3,0,2,"R"],[5,6,2,"L"],[2,5,3,"L"],[5,4,2,"U"],[0,5,3,"U"],[5,1,2,"L"],[7,4,2,"U"],[0,0,2,"R"],[3,1,2,"L"],[2,3,2,"D"]]},{"n":8,"cars":[[3,5,2,"L"],[2,2,3,"L"],[1,0,3,"U"],[0,7,2,"R"],[5,1,2,"L"],[2,6,2,"U"],[3,3,3,"R"],[2,0,2,"R"],[1,5,2,"U"],[6,6,2,"L"],[5,5,2,"R"],[5,0,3,"R"],[3,4,3,"R"],[3,1,2,"L"],[4,6,2,"U"],[6,3,2,"U"],[0,3,2,"R"]]},{"n":8,"cars":[[6,4,2,"U"],[3,1,3,"D"],[3,0,2,"R"],[0,3,2,"U"],[5,0,2,"D"],[0,1,3,"L"],[6,1,2,"L"],[3,6,3,"L"],[2,4,2,"U"],[0,5,2,"U"],[4,1,2,"U"],[1,3,2,"R"],[1,6,2,"D"],[7,6,2,"D"],[4,7,3,"L"],[1,0,2,"L"],[1,2,2,"R"],[7,2,3,"U"]]},{"n":8,"cars":[[4,7,2,"L"],[1,1,2,"U"],[1,5,2,"R"],[4,2,2,"R"],[3,0,2,"U"],[6,2,3,"U"],[4,3,2,"D"],[5,4,2,"U"],[3,6,2,"D"],[2,3,2,"U"],[6,1,2,"L"],[6,5,2,"D"],[1,0,2,"R"],[0,3,2,"R"],[2,6,2,"U"],[0,6,2,"D"],[3,5,2,"R"],[7,2,3,"U"]]},{"n":8,"cars":[[6,7,2,"L"],[1,6,2,"R"],[2,1,2,"D"],[0,2,2,"R"],[3,4,2,"D"],[3,1,2,"U"],[6,0,2,"D"],[0,6,2,"U"],[7,4,3,"U"],[6,3,3,"D"],[2,0,2,"L"],[3,3,2,"R"],[5,1,2,"U"],[7,1,3,"U"],[5,3,2,"D"],[1,3,3,"U"],[4,7,2,"L"],[4,5,2,"L"],[4,6,3,"R"]]},{"n":8,"cars":[[3,1,3,"R"],[5,6,2,"L"],[0,5,2,"U"],[0,2,3,"R"],[3,5,3,"R"],[6,0,3,"U"],[4,2,2,"D"],[7,0,2,"U"],[1,6,2,"U"],[2,0,3,"L"],[6,3,2,"D"],[7,4,3,"U"],[4,4,2,"L"],[2,6,2,"L"],[3,2,2,"U"],[5,7,3,"L"],[1,0,2,"U"],[2,7,2,"L"],[1,5,2,"L"]]},{"n":8,"cars":[[3,6,2,"L"],[0,3,3,"U"],[6,5,3,"U"],[1,0,2,"U"],[3,2,2,"D"],[5,2,2,"D"],[3,0,2,"D"],[4,2,3,"D"],[4,0,3,"L"],[0,2,2,"L"],[2,5,2,"D"],[1,7,2,"L"],[6,1,3,"U"],[2,1,3,"D"],[7,1,2,"D"],[4,7,2,"R"],[1,4,2,"U"],[0,6,2,"U"],[2,4,2,"L"]]},{"n":8,"cars":[[4,2,3,"U"],[2,1,2,"U"],[2,3,3,"U"],[4,5,3,"U"],[3,4,2,"U"],[0,1,3,"U"],[5,2,3,"R"],[1,0,3,"R"],[7,4,3,"D"],[5,0,2,"D"],[5,6,2,"R"],[6,1,2,"L"],[6,7,2,"L"],[6,3,2,"L"],[5,3,3,"D"],[1,3,2,"U"],[0,5,3,"U"],[1,6,3,"L"],[1,7,3,"L"],[6,0,2,"R"]]},{"n":8,"cars":[[0,0,3,"D"],[0,7,3,"L"],[2,3,3,"D"],[0,6,2,"L"],[5,5,3,"U"],[4,4,3,"D"],[3,2,2,"D"],[6,2,3,"U"],[7,4,3,"U"],[5,1,2,"R"],[2,1,2,"U"],[0,4,2,"R"],[1,1,3,"U"],[2,0,3,"L"],[6,6,2,"U"],[3,7,2,"R"],[5,2,2,"U"],[5,0,3,"R"],[2,6,2,"R"],[7,1,2,"U"]]},{"n":8,"cars":[[6,1,2,"L"],[5,4,3,"L"],[0,3,3,"U"],[0,2,3,"R"],[4,6,2,"R"],[3,7,2,"R"],[4,0,2,"D"],[2,4,2,"D"],[0,0,3,"L"],[5,0,3,"L"],[6,2,2,"U"],[1,5,2,"D"],[4,5,3,"R"],[3,4,2,"U"],[2,3,2,"L"],[2,1,2,"L"],[7,5,3,"D"],[1,7,2,"R"],[4,3,2,"D"],[5,1,2,"U"],[7,2,2,"U"]]},{"n":8,"cars":[[2,6,3,"L"],[1,3,2,"L"],[0,2,3,"U"],[5,5,3,"R"],[0,1,2,"R"],[3,4,2,"R"],[1,7,2,"L"],[3,7,3,"L"],[3,1,2,"D"],[1,2,2,"L"],[1,0,3,"R"],[5,0,2,"R"],[6,2,3,"D"],[5,6,3,"L"],[5,3,2,"U"],[1,5,2,"D"],[4,0,2,"D"],[2,4,2,"D"],[3,3,2,"R"],[4,2,2,"R"],[6,7,2,"L"]]},{"n":8,"cars":[[1,0,2,"D"],[0,2,3,"U"],[1,2,3,"D"],[2,0,2,"L"],[6,2,2,"D"],[7,4,2,"U"],[2,4,3,"D"],[4,0,2,"L"],[2,3,3,"R"],[2,1,2,"D"],[5,6,2,"R"],[7,1,2,"U"],[4,5,2,"D"],[0,6,2,"L"],[3,1,2,"L"],[5,1,2,"L"],[4,4,3,"R"],[0,0,2,"U"],[6,0,2,"L"],[5,5,2,"L"],[3,2,2,"L"]]},{"n":8,"cars":[[2,6,3,"R"],[3,4,2,"U"],[4,2,2,"R"],[0,5,2,"U"],[4,4,2,"U"],[4,1,3,"R"],[0,0,2,"U"],[4,7,3,"R"],[1,1,3,"R"],[0,3,3,"R"],[1,4,2,"L"],[5,3,3,"D"],[7,1,2,"U"],[7,5,2,"U"],[5,0,3,"L"],[1,6,2,"U"],[2,2,2,"R"],[6,4,2,"L"],[1,0,2,"L"],[2,7,2,"L"],[1,5,2,"R"],[6,5,2,"U"]]},{"n":8,"cars":[[4,0,2,"R"],[2,4,3,"L"],[1,3,2,"D"],[1,5,2,"L"],[7,1,2,"D"],[5,4,2,"L"],[2,3,3,"R"],[6,7,2,"L"],[7,4,2,"D"],[0,1,3,"U"],[5,1,3,"D"],[0,0,2,"R"],[1,1,2,"U"],[3,5,3,"U"],[2,1,2,"D"],[0,5,2,"U"],[0,7,3,"L"],[2,0,2,"R"],[6,6,2,"R"],[6,1,2,"D"],[3,1,2,"U"],[4,5,3,"U"]]},{"n":8,"cars":[[2,3,2,"D"],[0,5,3,"U"],[3,4,3,"D"],[7,5,3,"D"],[6,0,2,"L"],[3,0,2,"U"],[2,2,3,"R"],[1,3,2,"U"],[4,0,2,"L"],[5,7,2,"L"],[5,1,2,"U"],[1,5,2,"R"],[1,1,2,"R"],[5,4,3,"D"],[4,3,2,"D"],[7,1,3,"D"],[3,7,2,"L"],[1,6,2,"L"],[6,1,3,"U"],[1,0,2,"L"],[0,2,2,"R"],[6,4,3,"D"],[0,0,2,"U"]]},{"n":8,"cars":[[2,0,3,"L"],[0,7,3,"R"],[2,6,2,"R"],[5,6,2,"U"],[3,1,3,"L"],[0,0,2,"L"],[3,4,2,"L"],[3,3,3,"R"],[5,2,3,"L"],[2,1,3,"U"],[4,5,2,"U"],[6,4,3,"D"],[2,5,2,"R"],[1,3,2,"D"],[7,3,3,"U"],[0,3,2,"D"],[5,4,2,"U"],[5,0,3,"L"],[6,1,2,"L"],[7,6,2,"U"],[0,1,2,"U"],[1,5,2,"D"],[0,5,2,"D"]]},{"n":8,"cars":[[3,4,3,"U"],[2,3,2,"R"],[4,4,3,"L"],[5,1,2,"R"],[3,0,2,"L"],[5,2,2,"U"],[2,5,2,"U"],[0,6,2,"R"],[6,5,2,"U"],[1,2,2,"D"],[0,1,2,"R"],[1,7,2,"R"],[4,5,2,"R"],[0,4,3,"L"],[2,0,3,"U"],[7,4,2,"U"],[5,6,2,"U"],[3,7,2,"R"],[7,1,3,"U"],[4,1,2,"U"],[5,0,3,"L"],[0,2,2,"U"],[6,7,2,"R"],[6,2,2,"U"]]},{"n":8,"cars":[[5,1,3,"U"],[2,0,3,"D"],[0,2,3,"D"],[6,2,2,"R"],[2,5,3,"L"],[1,3,3,"R"],[0,6,3,"R"],[6,4,2,"U"],[3,0,2,"L"],[7,5,2,"D"],[2,7,3,"R"],[2,4,3,"R"],[5,6,2,"R"],[6,0,2,"U"],[4,2,2,"D"],[0,1,2,"R"],[3,1,2,"U"],[5,7,3,"R"],[3,6,2,"R"],[7,3,2,"U"],[1,4,2,"D"],[5,4,2,"D"],[0,7,2,"R"]]},{"n":8,"cars":[[3,5,3,"U"],[6,4,3,"D"],[4,4,2,"R"],[7,0,3,"D"],[3,1,3,"U"],[4,2,2,"R"],[0,3,2,"D"],[1,2,2,"D"],[4,0,2,"D"],[5,0,2,"R"],[1,0,3,"L"],[6,1,2,"U"],[1,5,2,"R"],[0,0,2,"D"],[2,2,3,"U"],[0,5,3,"D"],[5,3,3,"L"],[2,6,2,"U"],[5,7,3,"R"],[4,5,3,"D"],[7,5,2,"D"]]},{"n":8,"cars":[[0,7,2,"R"],[6,6,2,"R"],[2,0,2,"D"],[6,1,2,"R"],[6,0,2,"L"],[4,0,3,"D"],[6,5,2,"L"],[4,3,3,"D"],[5,4,2,"R"],[4,6,2,"L"],[2,2,2,"R"],[4,7,2,"R"],[2,3,2,"L"],[5,1,2,"U"],[2,5,2,"L"],[2,6,2,"D"],[0,3,2,"L"],[7,3,2,"U"],[0,2,2,"R"],[3,0,2,"D"],[1,4,2,"U"],[6,7,2,"R"],[5,3,2,"L"],[0,4,3,"D"],[0,0,2,"D"]]},{"n":8,"cars":[[2,2,2,"L"],[0,1,3,"U"],[4,1,2,"U"],[5,3,2,"D"],[7,5,3,"D"],[0,5,2,"R"],[7,2,2,"D"],[5,7,2,"L"],[1,2,2,"D"],[3,0,2,"R"],[0,7,2,"L"],[1,1,2,"R"],[6,0,2,"D"],[4,5,2,"U"],[0,0,3,"R"],[6,5,2,"D"],[5,0,3,"U"],[0,6,2,"R"],[2,3,2,"U"],[3,4,2,"D"],[2,7,2,"L"],[5,5,2,"D"],[6,2,3,"D"],[0,4,2,"L"],[2,6,2,"R"]]}];
// ---- Parking Jam core: geometry + solver (inlined into game.js by build.js) ----
const DIRV = { R: [1, 0], L: [-1, 0], D: [0, 1], U: [0, -1] };
function carCells(c) {
  const h = (c[3] === 'R' || c[3] === 'L'), out = [];
  for (let i = 0; i < c[2]; i++) out.push(h ? [c[0] + i, c[1]] : [c[0], c[1] + i]);
  return out;
}
// Cars never move before leaving, so each car's exit path is static: blk[i] = bitmask of cars sitting on it.
function computeBlockers(N, cars) {
  const grid = Array.from({ length: N }, () => new Array(N).fill(-1));
  cars.forEach((c, i) => carCells(c).forEach(([x, y]) => { grid[y][x] = i; }));
  return cars.map((c, i) => {
    const [dx, dy] = DIRV[c[3]]; let m = 0;
    const cells = carCells(c);
    // head cell = the cell farthest along heading
    let [hx, hy] = cells.reduce((a, b) => (b[0] * dx + b[1] * dy > a[0] * dx + a[1] * dy ? b : a));
    hx += dx; hy += dy;
    while (hx >= 0 && hy >= 0 && hx < N && hy < N) { if (grid[hy][hx] >= 0) m |= (1 << grid[hy][hx]); hx += dx; hy += dy; }
    return m;
  });
}
// Exhaustive DFS over "remaining cars" bitmasks. Returns an exit order (array of car indices) or null.
function solveOrder(blk, mask, pref) {
  const dead = new Set(), order = [];
  function dfs(m) {
    if (m === 0) return true;
    if (dead.has(m)) return false;
    let cand = [];
    for (let i = 0; i < blk.length; i++) if ((m >> i) & 1 && (blk[i] & m) === 0) cand.push(i);
    // prefer cars whose exit unblocks the most others
    cand.sort((a, b) => unblockCount(blk, m, b) - unblockCount(blk, m, a));
    for (const i of cand) { order.push(i); if (dfs(m & ~(1 << i))) return true; order.pop(); }
    dead.add(m); return false;
  }
  return dfs(mask) ? order : null;
}
function unblockCount(blk, m, i) { let n = 0; for (let j = 0; j < blk.length; j++) if (((m >> j) & 1) && j !== i && (blk[j] & m) === (1 << i)) n++; return n; }
// BFS over reachable remaining-car states; returns {minMoves, states} or null if cap exceeded.
function bfsMin(blk, full, cap) {
  let layer = [full], seen = new Set([full]), depth = 0;
  while (layer.length) {
    const next = [];
    for (const m of layer) {
      if (m === 0) return { minMoves: depth, states: seen.size };
      for (let i = 0; i < blk.length; i++) if ((m >> i) & 1 && (blk[i] & m) === 0) {
        const n = m & ~(1 << i);
        if (!seen.has(n)) { seen.add(n); next.push(n); if (seen.size > cap) return null; }
      }
    }
    layer = next; depth++;
  }
  return null;
}
// dependency depth = number of parallel "peeling" rounds
function peelDepth(blk, n) {
  let m = (n >= 31) ? -1 : (1 << n) - 1 >>> 0, rounds = 0; m = (1 << n) - 1;
  while (m) {
    let rem = 0;
    for (let i = 0; i < n; i++) if ((m >> i) & 1 && (blk[i] & m) === 0) rem |= (1 << i);
    if (!rem) return -1;
    m &= ~rem; rounds++;
  }
  return rounds;
}
function freeCount(blk, n) { let c = 0; for (let i = 0; i < n; i++) if (blk[i] === 0) c++; return c; }

// ==GAME==
(function () {
'use strict';
const $ = s => document.querySelector(s);
const cv = $('#cv'), ctx = cv.getContext('2d');
const TOTAL = LEVELS.length;
const PAL = ['#ef476f', '#06b6d4', '#ffd166', '#8ac926', '#9b5de5', '#ff924c', '#3a86ff', '#f15bb5', '#2ec4b6', '#e63946', '#fb8500', '#7cb518'];
let save = { unlocked: 1, stars: {}, mute: false };
try { const s = JSON.parse(localStorage.getItem('pj_v1') || 'null'); if (s) save = Object.assign(save, s); } catch (e) {}
function persist() { try { localStorage.setItem('pj_v1', JSON.stringify(save)); } catch (e) {} }

// ---------- audio ----------
let AC = null, master = null, paused = false;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = save.mute ? 0 : 0.5; master.connect(AC.destination); } catch (e) {} }
  if (AC && AC.state === 'suspended' && !paused) AC.resume();
  return AC;
}
function tone(f, d, type, vol, to, delay) {
  if (!audio() || save.mute) return;
  const t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol || 0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
}
const SFX = {
  honk() { tone(392, .14, 'square', .16); tone(494, .14, 'square', .14); tone(392, .16, 'square', .16, 0, .18); tone(494, .16, 'square', .14, 0, .18); },
  bump() { tone(130, .15, 'sine', .5, 45); },
  go() { tone(80, .55, 'sawtooth', .16, 260); tone(40, .5, 'sine', .3, 90); },
  click() { tone(660, .06, 'triangle', .25); },
  hint() { tone(880, .12, 'sine', .3); tone(1320, .2, 'sine', .25, 0, .1); },
  lift() { tone(200, .8, 'triangle', .3, 900); tone(120, .8, 'sawtooth', .1, 400); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', .3, 0, i * .09)); },
  star() { tone(1000, .2, 'sine', .3, 1500); }
};
function setMute(m) { save.mute = m; if (master) master.gain.value = m ? 0 : 0.5; $('#btnMute').innerHTML = m ? '&#128263;' : '&#128266;'; persist(); }

// ---------- state ----------
let N = 6, cars = [], blk = [], rem = 0, lvIdx = 0, moves = 0, bumps = 0, hint = null, playing = false, won = false;
let particles = [], shake = 0, winTimer = 0, T = 0, W = 0, H = 0, cs = 40, ox = 0, oy = 0, dpr = 1;
function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), ms || 1600); }
const HEAD = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 };

function loadLevel(i) {
  lvIdx = i; const L = LEVELS[i]; N = L.n;
  cars = L.cars.map((c, k) => ({ i: k, c: c.slice(), gone: false, started: false, col: PAL[k % PAL.length], kind: c[2] === 2 ? 'car' : (k % 2 ? 'bus' : 'truck'), exit: null, bump: 0, flash: 0, lift: 0 }));
  blk = computeBlockers(N, L.cars);
  rem = (1 << cars.length) - 1; moves = 0; bumps = 0; hint = null; won = false; winTimer = 0; particles = [];
  $('#lvl').textContent = i + 1; updHud(); layout();
  if (i === 0) toast('Tap a car to drive it out!', 2600);
}
function updHud() { $('#mv').textContent = moves; $('#cars').textContent = cars.filter(c => !c.started).length; }
function layout() {
  const r = $('#stage').getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(50, r.width); H = Math.max(50, r.height);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cs = Math.min(W, H) / (N + 2.2); ox = (W - cs * (N + 2)) / 2; oy = (H - cs * (N + 2)) / 2;
}
window.addEventListener('resize', layout);

// ---------- actions ----------
function center(c) { const h = c.c[3] === 'R' || c.c[3] === 'L'; return [c.c[0] + (h ? c.c[2] / 2 : .5), c.c[1] + (h ? .5 : c.c[2] / 2)]; }
function buildPath(c) {
  const [cx, cy] = center(c), d = c.c[3], a = -.5, b = N + .5;
  let e, p2, p3;
  if (d === 'R') { e = [b, cy]; p2 = [b, b]; p3 = [a, b]; }
  else if (d === 'L') { e = [a, cy]; p2 = [a, a]; p3 = [b, a]; }
  else if (d === 'D') { e = [cx, b]; p2 = [a, b]; p3 = [a, a]; }
  else { e = [cx, a]; p2 = [b, a]; p3 = [b, b]; }
  const pts = [[cx, cy], e, p2, p3], segs = []; let tot = 0;
  for (let k = 0; k < 3; k++) { const l = Math.hypot(pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]); segs.push(l); tot += l; }
  return { pts, segs, total: tot * 0.82 };
}
function P(path, s) {
  const { pts, segs } = path;
  if (s < 0) { const dx = pts[1][0] - pts[0][0], dy = pts[1][1] - pts[0][1], l = segs[0] || 1; return [pts[0][0] + dx / l * s, pts[0][1] + dy / l * s]; }
  for (let k = 0; k < 3; k++) { if (s <= segs[k] || k === 2) { const t = s / (segs[k] || 1); return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]; } s -= segs[k]; }
}
function PS(path, s) { let x = 0, y = 0; for (let k = -2; k <= 2; k++) { const p = P(path, s + k * .25); x += p[0]; y += p[1]; } return [x / 5, y / 5]; }
function puff(x, y, n, col, sp) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = (Math.random() * .5 + .3) * (sp || 3); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .4, max: .9, r: .06 + Math.random() * .1, col: col || '#ddd' }); } }
function startPlay() { if (!playing) { playing = true; window.KroszPlaygama?.gameplayStart(); } }
function tapCar(i) {
  if (won || paused) return; const c = cars[i]; if (c.started) return;
  startPlay(); audio(); hint = null; moves++;
  const b = blk[i] & rem;
  if (b) {
    bumps++; c.bump = 1; shake = .35; SFX.honk(); SFX.bump();
    cars.forEach(o => { if ((b >> o.i) & 1) o.flash = 1; });
    const [cx, cy] = center(c); puff(cx, cy, 8, '#ffcf33', 4);
  } else {
    c.started = true; rem &= ~(1 << i); c.path = buildPath(c); c.exit = { s: 0, v: 1.5 }; SFX.go();
  }
  updHud();
  if (!rem) winTimer = 0.1;
}
function bestHint() {
  const o = solveOrder(blk, rem); if (!o || !o.length) return -1; return o[0];
}
function doHint() { const i = bestHint(); if (i < 0) return; hint = { i, t: 0 }; SFX.hint(); toast('Tap the glowing car!'); }
function doRemove() {
  let best = -1, bs = -1;
  for (let j = 0; j < cars.length; j++) {
    if (!((rem >> j) & 1)) continue;
    let n = 0; for (let i = 0; i < cars.length; i++) if (((rem >> i) & 1) && (blk[i] & rem & (1 << j))) n++;
    const s = n * 10 + (blk[j] & rem ? 3 : 0);
    if (s > bs) { bs = s; best = j; }
  }
  if (best < 0) return;
  const c = cars[best]; c.started = true; c.lift = 0.001; rem &= ~(1 << best); hint = null; SFX.lift(); toast('Car airlifted!'); updHud();
  if (!rem) winTimer = 0.1;
}
function doSkip() {
  if (won) return;
  const k = lvIdx + 1; if (!save.stars[k]) save.stars[k] = 1;
  save.unlocked = Math.max(save.unlocked, Math.min(TOTAL, k + 1)); persist();
  if (lvIdx + 1 < TOTAL) { toast('Level skipped!'); loadLevel(lvIdx + 1); } else { showWin(1, true); }
}
function reward(id, fn) {
  const KP = window.KroszPlaygama;
  const p = KP && KP.showRewarded ? KP.showRewarded(id) : Promise.resolve(true);
  p.then(ok => { if (ok) fn(); });
}
document.querySelectorAll('[data-reward]').forEach(b => b.addEventListener('click', () => {
  if (won) return; audio();
  const id = b.dataset.reward;
  reward(id, id === 'hint' ? doHint : id === 'remove_car' ? doRemove : doSkip);
}));

function starsFor() { const n = cars.length; return bumps <= Math.max(1, Math.floor(n / 6)) ? 3 : bumps <= Math.max(3, Math.floor(n / 3)) ? 2 : 1; }
function showWin(st, skipped) {
  won = true; playing = false; window.KroszPlaygama?.gameplayStop();
  const k = lvIdx + 1;
  if (!skipped) { save.stars[k] = Math.max(save.stars[k] || 0, st); save.unlocked = Math.max(save.unlocked, Math.min(TOTAL, k + 1)); persist(); }
  $('#winTitle').textContent = k >= TOTAL && true ? (k >= TOTAL ? 'All Levels Clear!' : 'Level Clear!') : 'Level Clear!';
  $('#winInfo').textContent = 'Level ' + k + ' • ' + moves + ' moves • ' + bumps + ' honks';
  const ws = $('#winStars'); ws.innerHTML = '';
  for (let s = 0; s < 3; s++) { const e = document.createElement('span'); e.className = 's' + (s < st ? ' on' : ''); e.style.animationDelay = (.3 + s * .35) + 's'; e.textContent = '★'; ws.appendChild(e); if (s < st) setTimeout(SFX.star, 300 + s * 350); }
  $('#btnNext').style.display = k >= TOTAL ? 'none' : '';
  $('#win').classList.add('show'); SFX.win();
  for (let n = 0; n < 90; n++) particles.push({ x: Math.random() * N, y: -1, vx: (Math.random() - .5) * 4, vy: Math.random() * 4, life: 2.5, max: 2.5, r: .08, col: PAL[n % PAL.length], g: 6 });
  setTimeout(() => window.KroszPlaygama?.showInterstitial('level_complete'), 900);
}
function startLevel(i) { $('#menu').classList.remove('show'); $('#levels').classList.remove('show'); $('#win').classList.remove('show'); loadLevel(Math.max(0, Math.min(TOTAL - 1, i))); startPlay(); }
function openMenu() { playing = false; window.KroszPlaygama?.gameplayStop(); refreshMenu(); $('#menu').classList.add('show'); }
function refreshMenu() { let t = 0; for (const k in save.stars) t += save.stars[k]; $('#totalStars').textContent = '★ ' + t + ' / ' + TOTAL * 3 + ' stars  •  Level ' + Math.min(save.unlocked, TOTAL) + ' unlocked'; }
function buildGrid() {
  const g = $('#grid'); g.innerHTML = '';
  for (let k = 1; k <= TOTAL; k++) {
    const b = document.createElement('button'); b.className = 'lb' + (k > save.unlocked ? ' lock' : '') + (k === save.unlocked ? ' cur' : '');
    const s = save.stars[k] || 0;
    b.innerHTML = (k > save.unlocked ? '&#128274;' : k) + '<small>' + (k > save.unlocked ? '' : '★'.repeat(s) + '☆'.repeat(3 - s)) + '</small>';
    if (k <= save.unlocked) b.onclick = () => { SFX.click(); startLevel(k - 1); };
    g.appendChild(b);
  }
}
$('[data-action=start]').onclick = () => { audio(); SFX.click(); startLevel(Math.min(save.unlocked, TOTAL) - 1); };
$('#btnLevels').onclick = () => { audio(); buildGrid(); $('#menu').classList.remove('show'); $('#levels').classList.add('show'); };
$('#btnBack').onclick = () => { $('#levels').classList.remove('show'); openMenu(); };
$('#btnMenu').onclick = () => { SFX.click(); openMenu(); };
$('#btnRestart').onclick = () => { SFX.click(); loadLevel(lvIdx); };
$('#btnMute').onclick = () => { audio(); setMute(!save.mute); };
$('#btnNext').onclick = () => { SFX.click(); startLevel(lvIdx + 1); };
$('#btnReplay').onclick = () => { SFX.click(); startLevel(lvIdx); };
$('#btnWinMenu').onclick = () => { $('#win').classList.remove('show'); buildGrid(); $('#levels').classList.add('show'); };
window.addEventListener('keydown', e => {
  if (e.key === 'h' || e.key === 'H') $('[data-reward=hint]').click();
  else if (e.key === 'r' || e.key === 'R') loadLevel(lvIdx);
  else if (e.key === 'm' || e.key === 'M') setMute(!save.mute);
  else if (e.key === 'Escape') openMenu();
});
window.addEventListener('krosz:pause', () => { paused = true; if (AC && AC.suspend) AC.suspend(); });
window.addEventListener('krosz:resume', () => { paused = false; last = performance.now(); if (AC && !save.mute && AC.resume) AC.resume(); });

// ---------- input ----------
cv.addEventListener('pointerdown', e => {
  if ($('.ov.show')) return; audio();
  const r = cv.getBoundingClientRect(), wx = (e.clientX - r.left - ox - cs) / cs, wy = (e.clientY - r.top - oy - cs) / cs;
  const gx = Math.floor(wx), gy = Math.floor(wy); if (gx < 0 || gy < 0 || gx >= N || gy >= N) return;
  for (const c of cars) { if (c.started) continue; if (carCells(c.c).some(([x, y]) => x === gx && y === gy)) { tapCar(c.i); return; } }
});

// ---------- rendering ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }
function drawCarBody(c, flash, glow) {
  const L = c.c[2], w = .76, x0 = -L / 2 + .07, x1 = L / 2 - .07, col = c.col;
  // wheels
  ctx.fillStyle = '#111';
  [[x0 + .22, -w / 2 - .03], [x0 + .22, w / 2 - .06], [x1 - .3, -w / 2 - .03], [x1 - .3, w / 2 - .06]].forEach(([a, b]) => { rr(a, b, .26, .09, .03); ctx.fill(); });
  if (L === 3 && c.kind === 'truck') { [x0 + .75].forEach(a => { rr(a, -w / 2 - .03, .26, .09, .03); ctx.fill(); rr(a, w / 2 - .06, .26, .09, .03); ctx.fill(); }); }
  if (glow) { ctx.shadowColor = '#fff'; ctx.shadowBlur = 24 * glow; }
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2); g.addColorStop(0, shade(col, .35)); g.addColorStop(.5, col); g.addColorStop(1, shade(col, -.3));
  ctx.fillStyle = g; rr(x0, -w / 2, x1 - x0, w, .2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = .035; ctx.strokeStyle = shade(col, -.5); ctx.stroke();
  const glass = '#16263a';
  if (c.kind === 'car') {
    ctx.fillStyle = glass; rr(-.3, -w / 2 + .09, .78, w - .18, .12); ctx.fill();
    ctx.fillStyle = shade(col, .15); rr(-.18, -w / 2 + .14, .5, w - .28, .09); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.22)'; rr(.36, -w / 2 + .12, .06, w - .24, .03); ctx.fill();
  } else if (c.kind === 'truck') {
    ctx.fillStyle = '#e8edf3'; rr(x0 + .06, -w / 2 + .05, 1.55, w - .1, .08); ctx.fill();
    ctx.strokeStyle = '#b6c0cc'; ctx.lineWidth = .03; for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x0 + .06 + k * .31, -w / 2 + .08); ctx.lineTo(x0 + .06 + k * .31, w / 2 - .08); ctx.stroke(); }
    ctx.fillStyle = glass; rr(x1 - .62, -w / 2 + .1, .4, w - .2, .1); ctx.fill();
  } else {
    ctx.fillStyle = shade(col, .25); rr(x0 + .08, -w / 2 + .07, x1 - x0 - .16, w - .14, .1); ctx.fill();
    ctx.fillStyle = glass; for (let k = 0; k < 4; k++) { rr(x0 + .2 + k * .5, -w / 2 + .13, .4, w - .26, .06); ctx.fill(); }
    ctx.fillStyle = glass; rr(x1 - .3, -w / 2 + .1, .2, w - .2, .06); ctx.fill();
  }
  // lights
  ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(x1 - .06, -w / 2 + .12, .07, 0, 7); ctx.arc(x1 - .06, w / 2 - .12, .07, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff3b3b'; ctx.fillRect(x0, -w / 2 + .06, .05, .12); ctx.fillRect(x0, w / 2 - .18, .05, .12);
  // direction chevron on hood
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = .06; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hx = x1 - .24; ctx.beginPath(); ctx.moveTo(hx - .08, -.11); ctx.lineTo(hx + .06, 0); ctx.lineTo(hx - .08, .11); ctx.stroke();
  if (flash > 0) { ctx.fillStyle = 'rgba(255,40,40,' + (flash * .55) + ')'; rr(x0, -w / 2, x1 - x0, w, .2); ctx.fill(); }
}
function drawScene() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d2a3f'); bg.addColorStop(1, '#0f1626'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.save();
  const sx = shake > 0 ? (Math.random() - .5) * shake * 10 : 0, sy = shake > 0 ? (Math.random() - .5) * shake * 10 : 0;
  ctx.translate(ox + cs + sx, oy + cs + sy); ctx.scale(cs, cs);
  // ring road
  ctx.fillStyle = '#000'; ctx.globalAlpha = .35; rr(-.95, -.9, N + 1.9, N + 1.9, .5); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#2b303b'; rr(-1, -1, N + 2, N + 2, .5); ctx.fill();
  ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = .05; ctx.setLineDash([.25, .22]); ctx.lineDashOffset = -T * .8; rr(-.5, -.5, N + 1, N + 1, .35); ctx.stroke(); ctx.setLineDash([]);
  // clockwise arrows on ring
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  const arrow = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(.14, 0); ctx.lineTo(-.1, -.12); ctx.lineTo(-.1, .12); ctx.fill(); ctx.restore(); };
  for (let k = 1; k < N; k += 2) { arrow(k + .0, -.75, 0); arrow(N + .75, k, Math.PI / 2); arrow(N - k, N + .75, Math.PI); arrow(-.75, N - k, -Math.PI / 2); }
  // lot
  const lg = ctx.createLinearGradient(0, 0, N, N); lg.addColorStop(0, '#59616f'); lg.addColorStop(1, '#434a57'); ctx.fillStyle = lg; rr(0, 0, N, N, .12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = .025;
  for (let k = 1; k < N; k++) { ctx.beginPath(); ctx.moveTo(k, .05); ctx.lineTo(k, N - .05); ctx.moveTo(.05, k); ctx.lineTo(N - .05, k); ctx.stroke(); }
  ctx.strokeStyle = '#8e97a8'; ctx.lineWidth = .06; rr(0, 0, N, N, .12); ctx.stroke();
  // exit gaps marks (curb openings)
  // cars: shadow then body
  const list = cars.filter(c => !c.gone).sort((a, b) => (a.exit || a.lift ? 1 : 0) - (b.exit || b.lift ? 1 : 0));
  for (const c of list) {
    let [cx, cy] = center(c), ang = HEAD[c.c[3]], alpha = 1, sc = 1, lift = 0;
    if (c.exit) { const s = c.exit.s, p = PS(c.path, s), q = PS(c.path, s + .3), p0 = PS(c.path, Math.max(0, s - .3)); cx = p[0]; cy = p[1]; ang = Math.atan2(q[1] - p0[1], q[0] - p0[0]); if (c.exit.s < .1) ang = HEAD[c.c[3]]; if (s > c.path.total - 1.6) alpha = Math.max(0, (c.path.total - s) / 1.6); }
    else if (c.lift) { const t = c.lift; lift = Math.min(1, t / 1.1); sc = 1 + .22 * lift; cy -= lift * 1.2; alpha = t > .8 ? Math.max(0, 1 - (t - .8) / .4) : 1; }
    else if (c.bump > 0) { const d = Math.sin((1 - c.bump) * Math.PI) * .13, v = DIRV[c.c[3]]; cx += v[0] * d; cy += v[1] * d; }
    ctx.save(); ctx.globalAlpha = alpha;
    // shadow
    ctx.save(); ctx.translate(cx + .05 + lift * .5, cy + .08 + lift * 1.2); ctx.rotate(ang); ctx.scale(sc, sc); ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(-c.c[2] / 2 + .05, -.37, c.c[2] - .1, .74, .2); ctx.fill(); ctx.restore();
    ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(sc, sc);
    let gl = 0; if (hint && hint.i === c.i) gl = .6 + .4 * Math.sin(T * 8);
    drawCarBody(c, c.flash, gl);
    ctx.restore();
    if (c.lift) { // hook
      ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = '#ddd'; ctx.lineWidth = .05; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, -1.6); ctx.stroke();
      ctx.fillStyle = '#ffb300'; ctx.beginPath(); ctx.arc(cx, cy, .1, 0, 7); ctx.fill(); ctx.restore();
    }
  }
  // hint arrow
  if (hint) {
    const c = cars[hint.i];
    if (!c.started) {
      const [cx, cy] = center(c), v = DIRV[c.c[3]], off = c.c[2] / 2 + .35 + .12 * Math.sin(T * 8);
      ctx.save(); ctx.translate(cx + v[0] * off, cy + v[1] * off); ctx.rotate(HEAD[c.c[3]]);
      ctx.fillStyle = '#fff'; ctx.shadowColor = '#3fe07a'; ctx.shadowBlur = 16; ctx.strokeStyle = '#16a34a'; ctx.lineWidth = .05;
      ctx.beginPath(); ctx.moveTo(.3, 0); ctx.lineTo(-.15, -.3); ctx.lineTo(-.15, .3); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = 'rgba(255,255,255,' + (.6 - .4 * ((T * 1.5) % 1)) + ')'; ctx.lineWidth = .07; ctx.beginPath(); ctx.arc(0, 0, .5 + ((T * 1.5) % 1) * .9, 0, 7); ctx.stroke(); ctx.restore();
    }
  }
  // particles
  for (const p of particles) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore();
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  if (paused) return;
  now = performance.now(); const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; T += dt;
  if (shake > 0) shake = Math.max(0, shake - dt * 1.5);
  for (const c of cars) {
    if (c.flash > 0) c.flash = Math.max(0, c.flash - dt * 2.2);
    if (c.bump > 0) c.bump = Math.max(0, c.bump - dt * 3.3);
    if (c.exit) {
      c.exit.v = Math.min(15, c.exit.v + 26 * dt); c.exit.s += c.exit.v * dt;
      if (Math.random() < .5) { const p = PS(c.path, Math.max(0, c.exit.s - c.c[2] / 2)); puff(p[0], p[1], 1, 'rgba(200,200,200,.7)', 1); }
      if (c.exit.s >= c.path.total) { c.gone = true; c.exit = null; }
    }
    if (c.lift) { c.lift += dt; if (c.lift > 1.2) { c.gone = true; c.lift = 0; } else if (Math.random() < .6) puff(center(c)[0], center(c)[1] + 1, 1, '#ffe27a', 2); }
  }
  if (hint) { hint.t += dt; if (hint.t > 8) hint = null; }
  for (const p of particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; }
  particles = particles.filter(p => p.life > 0);
  if (!rem && !won && cars.every(c => c.gone)) { winTimer -= dt; if (winTimer <= 0) { winTimer = 99; showWin(starsFor()); } }
  drawScene();
}
setMute(save.mute); refreshMenu(); loadLevel(Math.min(save.unlocked, TOTAL) - 1); layout();
requestAnimationFrame(frame);
})();
