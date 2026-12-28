// All five components are positive, higher is better. Use pooled task
// means to compare speed without letting small differences dominate.
pub fn calculate(rows: &[[f64; 5]], weights: [f64; 5]) -> Vec<f64> {
    let mut norm = [0.; 5];
    for r in rows {
        for i in 0..5 {
            norm[i] += r[i] / rows.len() as f64;
        }
    }
    rows.iter()
        .map(|r| {
            (0..5)
                .map(|i| weights[i] * r[i] / (norm[i].max(0.1) + r[i]))
                .sum::<f64>()
                * 100.
                / weights.iter().sum::<f64>().max(1.)
        })
        .collect()
}
#[test]
fn prefers_accuracy() {
    let r = calculate(
        &[[1., 1., 1., 1., 1.], [0.2, 1.1, 1., 1., 1.]],
        [30., 20., 20., 15., 15.],
    );
    assert!(r[0] > r[1]);
}
#[test]
fn ties() {
    assert_eq!(calculate(&[[1.; 5]; 2], [1.; 5]), vec![50., 50.]);
}
